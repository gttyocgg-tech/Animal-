# Fábrica de vídeos

- `editor/` — projeto Remotion (TypeScript, 1920x1080, 30 fps). `cd editor && npm run dev` abre o Studio; `npm run build` renderiza o vídeo de teste de 3 s.
- `whisper/` — WhisperX em venv isolado (`whisper/.venv`, Python 3.11, CPU). Uso: `HF_HUB_DISABLE_XET=1 whisper/.venv/bin/python whisper/transcrever.py audio/arquivo.wav pt small`
- `ideias/ roteiros/ audio/ estilos/ videos/ thumbs/` — pastas de trabalho.
- `canal.md` — análise do canal modelo.
