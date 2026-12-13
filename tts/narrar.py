"""Gera narração em português com Piper (voz neural local, gratuita).

Uso:
  tts/.venv/bin/python tts/narrar.py texto.txt saida.wav [--voz tts/vozes/pt_BR-faber-medium.onnx] [--ritmo 1.0]

--ritmo < 1 fala mais rápido (length_scale do Piper).
Baixe vozes em https://huggingface.co/rhasspy/piper-voices (pasta pt/pt_BR).
"""
import argparse
import wave

from piper import PiperVoice, SynthesisConfig

p = argparse.ArgumentParser()
p.add_argument("texto")
p.add_argument("saida")
p.add_argument("--voz", default="tts/vozes/pt_BR-faber-medium.onnx")
p.add_argument("--ritmo", type=float, default=1.0)
a = p.parse_args()

voz = PiperVoice.load(a.voz)
texto = open(a.texto, encoding="utf-8").read().strip()
cfg = SynthesisConfig(length_scale=a.ritmo)
with wave.open(a.saida, "wb") as w:
    voz.synthesize_wav(texto, w, syn_config=cfg)
print("ok", a.saida)
