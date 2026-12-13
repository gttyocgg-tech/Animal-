# Fábrica de vídeos "E se … nascesse hoje?"

## IDENTIDADE VISUAL DO CANAL (escolhida pelo dono)

O canal segue o **método visual do canal modelo (NOWBORN, fase 3D)**: 3D estilizado, luz cinematográfica,
câmera sempre em movimento, cortes rápidos e rótulos curtos. O **conteúdo** (animais, cenários brasileiros,
nomes de personagens, rivais, regras, títulos) e a **marca** são deste canal.
Medidas de origem: `estilos/ENGENHARIA_REVERSA.md`. Exemplo aprovado: `estilos/testes/purussaurus_gancho_estilo_canal.mp4`.

**Isto é IDENTIDADE, não fôrma.** As regras abaixo dizem *como* tudo parece e soa. Elas **não** dizem quais cenas
existem. Cada vídeo escolhe os próprios planos a partir do roteiro.
Proibido: repetir a mesma sequência de cenas entre vídeos, reaproveitar um "plano modelo" fixo
(por exemplo, sempre abrir no mesmo rio ou sempre fechar no mesmo museu) ou copiar quadros, nomes e marca d'água do canal modelo.

### Imagem e traço
- 3D estilizado com **proporções levemente cartunescas** (olhos grandes e brilhantes, formas limpas), textura simples de pele, pelo e escama. **Sem contorno nem linha preta.**
- Pessoas são bonecos 3D simples, **sem rosto detalhado**, com roupa em cor viva (amarelo, azul, vermelho) para dar escala.
- Profundidade de campo leve e reflexos na água. Sem vinheta forte.
- Ficha fixa do herói em cada vídeo (cor, manchas, cicatriz) para manter a continuidade entre planos.

### Cores
- **A luz conta a história**: amanhecer rosa-dourado (nascimento e eco final) → sol alto, céu azul (miolo) → entardecer laranja-roxo (conflito) → noite azul ou chuva (perigo) → submerso verde-azulado com raios (cenas na água).
- Saturação média (não neon) e tom neutro-quente.
- Rótulos: **branco `#FFFFFF`** + **amarelo `#FFD23F`** (destaque). Tarja de etiqueta: preto a 38% de opacidade. Sombra de texto: `0 3px 10px rgba(0,0,0,.55)`.

### Fontes
- **Montserrat 800** (caixa alta) para título, etiquetas, cartelas e idade.
- **Montserrat 700** para local e textos de apoio.
- Carregar com `@remotion/google-fonts/Montserrat`, subsets `latin` e `latin-ext` (acentos).

### Rótulos (o que pode aparecer, nunca obrigatório)
- **Título** no canto superior esquerdo, só nos primeiros 2–3 s: "E SE UM [CRIATURA] NASCESSE HOJE?"
- **Etiqueta de animal ou personagem**: barra amarela vertical + nome em tarja ("ONÇA-PINTADA", "O RIVAL").
- **Local** na base esquerda: "● RIO NEGRO · AMAZONAS · BRASIL" (bolinha amarela, espaçamento largo).
- **Idade** no canto superior direito: "IDADE n" em amarelo, frase curta de tamanho em branco embaixo.
- **Cartela** central-baixa: frase-chave com a última palavra em amarelo ("VOCÊ É UM PURUSSAURUS").
- Sem legenda corrida palavra a palavra (a imagem fica limpa).
- Números em rótulos só com fonte verificada (ver `roteiros/regras_roteiro.md`).

### Câmera
- A câmera **quase nunca para** (parada ≤ 5% do tempo).
- Mistura alvo: **pan/tilt ≈ 50%**, **zoom in ≈ 35%** (ênfase no bicho, olho, dente), **zoom out ≈ 12%** (revelar escala).
- Movimento suave com easing in-out (seno). Escala entre 1,02 e 1,85, sem nunca mostrar a borda da imagem.
- Um plano parado e curto é permitido como "susto" (ex.: ovo rachando), no máximo um a cada bloco.

### Cortes e transições
- **Corte seco**, um a cada **2–3,3 s** (≈ 18 cortes/min). O corte cai na **virada de frase**, com o tempo vindo do WhisperX.
- Inserts curtos de 0,3–0,9 s para detalhe (olho, pegada, régua).
- Sem transição de efeito (sem wipe, fade, glitch ou zoom-blur). A única exceção é o **fade-out de 3–4 s** no fim do vídeo.

### Efeitos visuais
- **Poeira/pólen na luz** (camada Three.js, `editor/src/canal/Particulas.tsx`) em cenas de dia e amanhecer. A cor segue a luz da cena e a deriva vai contra o pan da câmera.
- **Raios de sol suaves** (god rays) por cima em amanhecer, dia e entardecer. Nada à noite.

### Som (efeitos sonoros e mixagem)
- Narração **contínua, sem silêncio** entre frases, com voz grave e ritmo de ~160–170 palavras/min.
- **Trilha grave contínua** (subgrave ~55 Hz + pad) uns 10 dB abaixo da voz, sem "drop" e sem pico dramático.
- **Impacto grave** (subgrave curto) só em revelações (ovo racha, primeiro ataque, virada). No máximo 1 a cada ~30 s.
- Sem efeito "whoosh" em corte.
- Master: **−14 LUFS**, faixa dinâmica ≤ 3 LU, pico ≤ −1,5 dBTP (pós-processo com `loudnorm`). Graves (< 250 Hz) ≈ 40–50% da energia.

## Pipeline
1. Roteiro em `roteiros/` (regras em `roteiros/regras_roteiro.md`).
2. Narração: `tts/.venv/bin/python tts/narrar.py texto.txt audio/x.wav` (Piper pt-BR, grátis). Voz em `tts/vozes/` (baixar do Hugging Face rhasspy/piper-voices).
3. Tempos: `whisper/transcrever.py` → `whisper/alinhar_roteiro.py roteiro.txt whisper.json saida.json` (corrige nomes que o Whisper erra).
4. Imagens 3D por plano em `videos/<tema>/`, com cópia das usadas em `editor/public/<tema>/`.
5. Remotion + Three.js em `editor/` (exemplo: `src/canal/Gancho.tsx`). Render:
   `npx remotion render src/index.ts <Id> out.mp4 --gl=swangle --browser-executable=/opt/pw-browsers/chromium`
6. Masterizar o áudio: `ffmpeg -i out.mp4 -c:v copy -af loudnorm=I=-14:LRA=3:TP=-1.5 -c:a aac final.mp4`

## Git
Trabalhar e dar push só no branch `claude/vibrant-heisenberg-6tvszk`.
