"""Transcreve um áudio e devolve cada palavra com início e fim em segundos.
Uso: whisper/.venv/bin/python whisper/transcrever.py audio/arquivo.mp3 [idioma] [modelo]
"""
import json, sys
import whisperx

audio_path = sys.argv[1]
lang = sys.argv[2] if len(sys.argv) > 2 else "pt"
model_name = sys.argv[3] if len(sys.argv) > 3 else "small"
device, compute = "cpu", "int8"

audio = whisperx.load_audio(audio_path)
model = whisperx.load_model(model_name, device, compute_type=compute, language=lang)
result = model.transcribe(audio, batch_size=4, language=lang)
align_model, meta = whisperx.load_align_model(language_code=lang, device=device)
aligned = whisperx.align(result["segments"], align_model, meta, audio, device)

words = [
    {"palavra": w["word"], "inicio": round(w["start"], 3), "fim": round(w["end"], 3)}
    for seg in aligned["segments"] for w in seg.get("words", []) if "start" in w
]
print(json.dumps(words, ensure_ascii=False, indent=2))
