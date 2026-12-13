"""Engenharia reversa de um vídeo: cortes, luz, sombra, câmera, cor, volume, graves e silêncio.

Uso: python -I estilos/analisar_video.py video.mp4 saida_dir
Gera: saida_dir/<nome>.csv (1 linha por segundo), <nome>.json (resumo), <nome>_sheet.jpg (contact sheet).
Requer ffmpeg/ffprobe, numpy, opencv-python-headless, pillow.
"""
import csv, json, os, re, subprocess, sys, tempfile
import cv2
import numpy as np
from PIL import Image

video, outdir = sys.argv[1], sys.argv[2]
name = os.path.splitext(os.path.basename(video))[0]
os.makedirs(outdir, exist_ok=True)


def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True)


# ---------- ficha técnica
probe = json.loads(run(["ffprobe", "-v", "error", "-show_format", "-show_streams", "-of", "json", video]).stdout)
vs = next(s for s in probe["streams"] if s["codec_type"] == "video")
num, den = vs["r_frame_rate"].split("/")
fps = float(num) / float(den)
dur = float(probe["format"]["duration"])
info = {"arquivo": name, "duracao_s": round(dur, 2), "fps": round(fps, 3), "resolucao": f'{vs["width"]}x{vs["height"]}',
        "bitrate_kbps": round(int(probe["format"]["bit_rate"]) / 1000)}

# ---------- cortes (detecção de cena em todos os quadros)
r = run(["ffmpeg", "-hide_banner", "-i", video, "-vf", "select='gt(scene,0.22)',showinfo", "-an", "-f", "null", "-"])
cuts = sorted({round(float(m), 2) for m in re.findall(r"pts_time:([\d.]+)", r.stderr)})
cuts = [c for c in cuts if c > 0.2]
info["n_cortes"] = len(cuts)
info["cortes_por_min"] = round(len(cuts) / dur * 60, 2)
gaps = np.diff([0] + cuts + [dur])
info["duracao_media_plano_s"] = round(float(np.mean(gaps)), 2)
info["plano_mais_curto_s"] = round(float(np.min(gaps)), 2)
info["plano_mais_longo_s"] = round(float(np.max(gaps)), 2)

# ---------- 1 quadro por segundo (cor, luz, sombra)
with tempfile.TemporaryDirectory() as tmp:
    run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-i", video, "-vf", "fps=1,scale=320:-2", "-q:v", "4", f"{tmp}/f_%05d.jpg"])
    files = sorted(os.listdir(tmp))
    rows, thumbs = [], []
    for i, f in enumerate(files):
        img = cv2.imread(f"{tmp}/{f}")
        thumbs.append(img)
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY).astype(np.float32)
        hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
        h, w = gray.shape
        centro = gray[h // 4:3 * h // 4, w // 4:3 * w // 4].mean()
        borda = np.concatenate([gray[:h // 6].ravel(), gray[-h // 6:].ravel(), gray[:, :w // 6].ravel(), gray[:, -w // 6:].ravel()]).mean()
        b, g, rr = [img[:, :, k].mean() for k in range(3)]
        rows.append({
            "t": i,
            "luz_media": round(float(gray.mean()), 1),
            "contraste": round(float(gray.std()), 1),
            "sombra_pct": round(float((gray < 40).mean() * 100), 1),
            "brilho_pct": round(float((gray > 215).mean() * 100), 1),
            "saturacao": round(float(hsv[:, :, 1].mean()), 1),
            "matiz": round(float(hsv[:, :, 0].mean() * 2), 0),
            "calor_R_menos_B": round(float(rr - b), 1),
            "vinheta_centro_menos_borda": round(float(centro - borda), 1),
        })

# ---------- movimento de câmera (fluxo óptico, 6 fps, 160 px)
with tempfile.TemporaryDirectory() as tmp:
    run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-i", video, "-vf", "fps=6,scale=160:-2,format=gray", f"{tmp}/m_%06d.png"])
    mf = sorted(os.listdir(tmp))
    prev, mot = None, {}
    for i, f in enumerate(mf):
        cur = cv2.imread(f"{tmp}/{f}", 0)
        if prev is not None:
            t = i / 6.0
            if not any(abs(t - c) < 0.2 for c in cuts):
                flow = cv2.calcOpticalFlowFarneback(prev, cur, None, 0.5, 2, 15, 2, 5, 1.1, 0)
                h, w = cur.shape
                ys, xs = np.mgrid[0:h, 0:w]
                xs = xs - w / 2
                ys = ys - h / 2
                dx, dy = flow[..., 0].mean(), flow[..., 1].mean()
                zoom = ((flow[..., 0] * xs + flow[..., 1] * ys).sum() / ((xs ** 2 + ys ** 2).sum()))  # >0 = aproximando
                mot.setdefault(int(t), []).append((dx, dy, zoom))
        prev = cur
for r_ in rows:
    v = np.array(mot.get(r_["t"], [(0, 0, 0)]))
    dx, dy, z = v.mean(0) * 6  # por segundo
    r_["pan_x_px_s"] = round(float(dx), 2)
    r_["pan_y_px_s"] = round(float(dy), 2)
    r_["zoom_pct_s"] = round(float(z * 100), 2)
    mag = abs(dx) + abs(dy) + abs(z) * 80
    r_["camera"] = "parada" if mag < 0.6 else ("zoom_in" if z > 0 and abs(z) * 80 >= max(abs(dx), abs(dy)) else "zoom_out" if abs(z) * 80 >= max(abs(dx), abs(dy)) else "pan/tilt")
    r_["corte_neste_segundo"] = int(any(r_["t"] <= c < r_["t"] + 1 for c in cuts))

# ---------- áudio: volume, graves, silêncio
with tempfile.TemporaryDirectory() as tmp:
    wav = f"{tmp}/a.wav"
    run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-i", video, "-ac", "1", "-ar", "16000", wav])
    import wave
    with wave.open(wav) as wf:
        sr = wf.getframerate()
        x = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).astype(np.float32) / 32768
    lu = run(["ffmpeg", "-hide_banner", "-nostats", "-i", video, "-af", "ebur128=peak=true", "-f", "null", "-"]).stderr
    integrated = re.findall(r"I:\s+(-?[\d.]+) LUFS", lu)
    lra = re.findall(r"LRA:\s+([\d.]+) LU", lu)
    peak = re.findall(r"Peak:\s+(-?[\d.]+) dBFS", lu)
    info["loudness_LUFS"] = float(integrated[-1]) if integrated else None
    info["faixa_dinamica_LU"] = float(lra[-1]) if lra else None
    info["pico_dBFS"] = float(peak[-1]) if peak else None

    n = len(x) // sr
    sil = []
    for s in range(n):
        seg = x[s * sr:(s + 1) * sr]
        rms = np.sqrt(np.mean(seg ** 2) + 1e-12)
        spec = np.abs(np.fft.rfft(seg * np.hanning(len(seg)))) ** 2
        fr = np.fft.rfftfreq(len(seg), 1 / sr)
        tot = spec.sum() + 1e-12
        if s < len(rows):
            rows[s]["volume_dB"] = round(float(20 * np.log10(rms)), 1)
            rows[s]["graves_pct"] = round(float(spec[fr < 250].sum() / tot * 100), 1)    # 0-250 Hz
            rows[s]["medios_pct"] = round(float(spec[(fr >= 250) & (fr < 4000)].sum() / tot * 100), 1)
            rows[s]["agudos_pct"] = round(float(spec[fr >= 4000].sum() / tot * 100), 1)
        sil.append(20 * np.log10(rms) < -45)
    # intervalos de silêncio >= 0.5 s (resolução de 0,1 s)
    win = int(sr * 0.1)
    low = [20 * np.log10(np.sqrt(np.mean(x[i:i + win] ** 2) + 1e-12)) < -45 for i in range(0, len(x) - win, win)]
    ints, st = [], None
    for i, l in enumerate(low + [False]):
        if l and st is None:
            st = i
        if not l and st is not None:
            if (i - st) >= 5:
                ints.append((round(st / 10, 1), round(i / 10, 1)))
            st = None
    info["silencios_>=0.5s"] = ints
    info["silencio_total_s"] = round(sum(b - a for a, b in ints), 1)
    info["volume_medio_dB"] = round(float(np.mean([r_.get("volume_dB", -90) for r_ in rows])), 1)
    info["graves_medio_pct"] = round(float(np.mean([r_.get("graves_pct", 0) for r_ in rows])), 1)

# ---------- resumo visual
for k in ["luz_media", "contraste", "sombra_pct", "brilho_pct", "saturacao", "calor_R_menos_B", "vinheta_centro_menos_borda"]:
    info[f"media_{k}"] = round(float(np.mean([r_[k] for r_ in rows])), 1)
cam = [r_["camera"] for r_ in rows]
info["camera_pct"] = {c: round(cam.count(c) / len(cam) * 100, 1) for c in set(cam)}
info["cortes_s"] = cuts

with open(f"{outdir}/{name}.csv", "w", newline="") as fh:
    wr = csv.DictWriter(fh, fieldnames=list(rows[0].keys()))
    wr.writeheader()
    wr.writerows(rows)
json.dump(info, open(f"{outdir}/{name}.json", "w"), ensure_ascii=False, indent=1)

# contact sheet: 24 quadros uniformes
idx = np.linspace(0, len(thumbs) - 1, 24).astype(int)
cols, tw = 6, 320
sel = [cv2.cvtColor(cv2.resize(thumbs[i], (tw, int(thumbs[i].shape[0] * tw / thumbs[i].shape[1]))), cv2.COLOR_BGR2RGB) for i in idx]
th = sel[0].shape[0]
sheet = Image.new("RGB", (cols * tw, 4 * th))
for k, im in enumerate(sel):
    sheet.paste(Image.fromarray(im), ((k % cols) * tw, (k // cols) * th))
sheet.save(f"{outdir}/{name}_sheet.jpg", quality=80)
print(json.dumps({k: v for k, v in info.items() if k not in ("cortes_s",)}, ensure_ascii=False))
