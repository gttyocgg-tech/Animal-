# Engenharia reversa: "What If … Was Born Today" (canal NOWBORN)

Base: os **10 vídeos** da sua pasta do Drive (Dragon, Leviathan, Unicorn, Spinosaurus, Mosasaurus, Biggest Flying Animal, Carnotaurus, Vasuki, Giganotosaurus, Megalodon), 7 a 12,5 min cada, ~105 min no total.

**Como foi medido** (`estilos/analisar_video.py`, reaproveitável em qualquer vídeo novo seu):
- **1 quadro por segundo** de cada vídeo: luz média, contraste, % de sombra (pixels < 16%) e de brilho estourado (> 84%), saturação, "calor" (vermelho − azul) e vinheta (centro − borda). Tabelas completas em `estilos/analise/<nome>.csv` (uma linha por segundo) e `<nome>.json`.
- **Cortes:** detecção de mudança de cena em todos os quadros (limiar 0,22). Fusões lentas podem não contar e movimentos de câmera muito rápidos podem contar a mais; trate como ±10%.
- **Câmera:** fluxo óptico a 6 quadros/s (pan/tilt, zoom in/out, parada). É uma estimativa: um bicho se movendo também aparece como "pan".
- **Áudio:** volume por segundo, loudness integrada (LUFS), faixa dinâmica, silêncios ≥ 0,5 s e **% de energia nos graves (0–250 Hz)** da mistura inteira (voz + trilha juntas; não separei as duas).
- Contact sheets de 24 quadros em `estilos/analise/<nome>_sheet.jpg`.
- **O que eu não fiz:** não ouvi o áudio (só medi), e não separei voz de música. Onde digo "música/efeito" é inferência pelos números.

---

## 1. Resultado em uma tela

| Item | Fase 2D (Dragon, Leviathan, Unicorn) | Fase 3D (os outros 7) |
|---|---|---|
| Resolução / quadros por segundo | 1080p (Unicorn 720p) · **24 fps** | 1080p · **30 fps** |
| Duração | 7:00 – 10:50 | 10:24 – 12:29 |
| **Cortes por minuto** | **10,9** (9,8 – 12,0) | **18,3** (15,4 – 23,4) |
| Duração média de um plano | **5,5 s** | **3,3 s** |
| Plano mais longo | ~31 s (mapas/infográficos parados) | ~28 s (44,5 s no máximo, em Mosasaurus/Giganotosaurus) |
| Loudness integrada | −14,7 LUFS | **−14,3 LUFS** (−14,0 a −15,1) |
| Faixa dinâmica | 3,4 LU | **2,5 LU** (muito comprimido, volume quase constante) |
| Pico | −0,7 dBFS | −1,6 dBFS |
| Graves (0–250 Hz) | 39% | **44%** (38–51%) |
| Silêncio ≥ 0,5 s | 0 s | **0 s** (só 2 de 0,5 s em Mosasaurus) |
| Luz média (0–255) | 85 (escuro) | 118 |
| Sombras profundas | 37% da imagem | 10% |
| Brilho estourado | 3% | 9,5% (22% em Spinosaurus: fundo branco de infográfico) |
| Saturação (0–255) | 126 | 88 |
| Tom de cor | frio (−21) | neutro-quente (+4); submarinos frios (−40), terrestres quentes (+13 a +32) |
| Vinheta (centro − borda) | **+27 a +47** (centro bem mais claro) | −7 a +18 (em geral quase nenhuma) |
| Câmera parada | 29 – 37% do tempo | **2 – 7%** |
| Pan/tilt | 19 – 33% | 43 – 56% |
| Zoom in (aproximar) | 23 – 30% | 27 – 43% |
| Zoom out | 10 – 15% | 11 – 22% |

**Leitura:** o canal evoluiu de **2D plano, escuro e mais lento** para **3D estilizado, mais claro e quase sempre com câmera em movimento**. Os vídeos mais recentes são os 3D. Para "replicar fielmente" o que está funcionando hoje, use a **fase 3D** como alvo.

## 2. Cortes (ritmo)

- **Fase 3D:** um corte a cada **3,3 s** (≈ 18/min). O ritmo é **plano o vídeo todo**: por décimo do vídeo, 15–31 cortes (≈ 62 s cada), sem pico no meio, nem desaceleração perceptível no final. Exceção: Giganotosaurus abre acelerado (21 cortes nos 30 s iniciais) e cai no 2º décimo.
- **Abertura (primeiros 30 s):** 7–11 cortes (≈ 1 a cada 3 s).
- **Fecho (últimos 30 s):** 4–9 cortes. Termina um pouco mais calmo.
- **Fase 2D:** ritmo mais lento e irregular (Unicorn: 17 cortes no 1º décimo, 4–5 no meio, 14 no fim).
- **Plano mais curto:** 0,1–0,9 s (inserts: dente, mapa, jornal, relógio). **Mais longo:** 14–44 s (infográfico ou câmera lenta sobre o animal).
- Conta de bolso: vídeo de 10:30 ≈ **190 cortes** na fase 3D, ≈ 115 na fase 2D.

## 3. Luz, sombra e cor (o que dá o "look")

- **Hora do dia como personagem:** a luz muda com o capítulo: **nascer do sol/pôr do sol** (laranja-rosa, vinheta suave) para nascimento e fim; **sol alto** (céu azul, sombras curtas) para o miolo; **noite/chuva/névoa** para o perigo; **submerso** (raios de luz, verde-azulado, partículas) para os vídeos marinhos.
- **Fase 3D:** iluminação "cinematográfica de jogo": luz solar direcional forte, **raios de luz** (god rays) e **reflexos na água**, sombras suaves, profundidade de campo leve; paleta saturada média (88), contraste médio 39.
- **Fase 2D:** céu em degradê, sol com brilho (lens flare) no canto, **vinheta forte** (bordas escuras), paleta fria e saturada (126–170), fundos azul-marinho para marinhos e cartões de dados.
- **Sombras:** 5–18% da imagem nos 3D; 24–51% nos 2D (cenas noturnas, abissais).
- **Infográficos (cartões):** **fundo claro/creme ou azul-marinho liso**, objeto 3D no centro, rótulo curto em amarelo/branco. Estes quadros "estouram" o brilho e zeram as sombras.

## 4. Câmera e movimentos

- **Fase 3D: a câmera quase nunca para** (2–7%). Mistura: **pan/tilt ≈ 50%**, **zoom in ≈ 35%** (aproximação lenta no animal, ênfase), **zoom out ≈ 12%** (revelar escala).
- **Planos recorrentes (pelos quadros):** (1) plano aberto de paisagem ao amanhecer; (2) **plano de escala**: o animal ao lado de um objeto/pessoa/animal moderno com régua/cota; (3) **câmera subjetiva baixa** na altura do bicho; (4) **plongée/vista aérea** de mapa; (5) **inserts** em close (olho, dente, pegada, ovo); (6) cartão-infográfico.
- Fase 2D: câmera "parada" 30%+ (cenário 2D com paralaxe lento), o resto são deslocamentos laterais lentos e zooms de 3–6%.

## 5. Efeitos e elementos gráficos fixos

- **Marca d'água** `@now_born` pequena no canto inferior (3D). **Legenda palavra a palavra** no terço inferior (2D) / limpa nos 3D.
- **Rótulos de idade:** `AGE 1 · you're 2 metres long` no canto superior direito, em branco/amarelo, e **rótulo de localização** no canto inferior esquerdo ("KUTCH · GUJARAT · INDIA"). O nome do animal-cena aparece em tarja ("SHORT-TOED SNAKE EAGLE", "BANNI BUFFALO").
- **Comparação de tamanho:** barras com cotas ("7 M"), régua, silhueta ao lado do animal ou de uma pessoa.
- **Cartões de dados:** "SURVIVAL TEST" (barras de tamanho, velocidade, armas), placar ("WADER 2 × 2 SWIMMER"), contagem de ovos ("40"), "−99%" com ícones.
- **Recortes de realidade:** jornal, manchete, telefone, ano em tela cheia ("2005", "2016"), placa de regras.
- **Último quadro:** "WHICH CREATURE SHOULD BE BORN TODAY NEXT? / TELL US IN THE COMMENTS" com silhuetas de 3 opções (uma delas "?"), seguido de botões Comment/Like/Subscribed.
- **Primeiro quadro:** título "WHAT IF A [CRIATURA] WAS BORN TODAY?" no canto superior esquerdo, sobre uma cena já em movimento.

## 6. Áudio (volume, graves, silêncio)

- **Loudness:** praticamente **−14 LUFS** em todos (YouTube normaliza para ≈ −14). **Faixa dinâmica 2–3 LU**: voz e trilha sempre no mesmo nível, sem picos nem vales.
- **Volume médio por segundo:** ≈ −18,5 dB RMS (desvio de 2–3 dB). O **trecho mais alto** costuma cair nos primeiros 10 s (gancho: Spinosaurus s3, Mosasaurus s5, Dragon s10) ou numa cena de ação no 2º tempo.
- **Graves:** 38–51% da energia abaixo de 250 Hz (voz masculina grave + trilha com subgrave). Mais graves em Vasuki (51%), Carnotaurus (49%), Megalodon (49%); menos em Unicorn (28%), a fase 2D mais "leve".
- **Silêncio:** **não há pausas**; a narração é contínua e a trilha preenche tudo. Só há **fade-out nos últimos 3–4 s** (queda para −25 a −42 dB). As duas únicas pausas ≥ 0,5 s estão em Mosasaurus (aos 6:15 e no último segundo).
- **Sem música dramática com picos:** nenhum "drop" mensurável; o drama vem do roteiro.

## 7. Estrutura narrativa (checada na transcrição de Deinosuchus e nos cartões dos vídeos)

`0:00` cena do presente → `0:16` você nasce → saltos de idade (1, 2, 4, 5, 7, 10, 12, 20, 35) → regras numeradas → rival com nome → `~9:30` mistério ("ninguém sabe…") → eco da frase inicial → `10:00+` pergunta final para os comentários.
Ritmo de roteiro ≈ **160 palavras/min**; 1 ideia nova a cada 10–15 s, 1 corte a cada ~3 s.

---

# STORYBOARD: vídeo-piloto, tema e personagem seus

**Regra:** replica **o método** (ritmo, luz, câmera, rótulos, estrutura), não o conteúdo, os títulos, os nomes de rival nem o desenho do canal-modelo.

**Tema piloto (da lista de caminhos novos do `canal.md`):** *E se um **Purussaurus** (jacaré-gigante do Mioceno, Amazônia) nascesse hoje?* Cenário: **Pantanal/Rio Negro, Brasil**. Ele ainda não foi feito pelo canal-modelo e dá identidade brasileira.
- Título: **E SE UM PURUSSAURUS NASCESSE HOJE?** (versão EN: *What If a Purussaurus Was Born Today?*)
- Duração alvo: **10:30** (≈ 1.700 palavras).
- Marcações `[verificar]` = fatos que o Roteirista/Auditor **tem de confirmar em fonte** antes de gravar. Não invente números.

**Personagem (ficha fixa, para todos os planos)**
- **Herói: "Purus"**, filhote → adulto. Corpo 3D estilizado, **proporções levemente cartunescas** (olhos grandes e brilhantes, focinho largo), pele em **verde-oliva com manchas escuras**; uma **cicatriz clara na cauda** que aparece depois do 1º ataque (serve de continuidade e de "assinatura").
- **Pessoas:** sempre bonecos 3D simples, sem rosto detalhado (cores de roupa vivas: amarelo, azul, vermelho) para o espectador ver a escala; recorrente: **a menina da canoa** (foto no começo, cientista no fim).
- **Rival nomeado:** onça-pintada apelidada **"Cicatriz"** [apelido é invenção sua; confirme que não conflita com o canal-modelo], dona do trecho do rio. Perde no fim.
- **Refrão:** **"Regra um/dois/três"** (sobrevivência). Escreva as **suas** regras e altere o nome ("Lei do Rio").
- **Rótulos fixos:** `IDADE n · você tem X m` (topo direito), local (base esquerda), marca d'água do canal (base direita).

**Estilo visual (link direto à análise)**
- 3D estilizado, 30 fps, 1080p, **cortes a cada ≈ 3,3 s** (18–19/min).
- Câmera em movimento ~95% do tempo: **50% pan/tilt, 35% zoom in, 12% zoom out, ≤5% parada**.
- Luz por capítulo: amanhecer dourado (nascimento) → sol alto (miolo) → entardecer laranja-rosa (conflito) → noite/chuva (perigo) → amanhecer (final).
- Volume: voz + trilha a **−14 LUFS**, faixa dinâmica ≤ 3 LU, graves ≈ 45%, sem silêncio, fade de 3–4 s no fim.

## Bloco 0: Gancho (0:00–0:30) ≈ 9 cortes

| # | Tempo | Imagem / personagem | Câmera | Luz | Rótulo / legenda | Som |
|---|---|---|---|---|---|---|
| 1 | 0:00–0:03 | Plano aberto do Rio Negro ao amanhecer, névoa na água; título "E SE UM PURUSSAURUS NASCESSE HOJE?" no canto superior esquerdo | Pan lento da esquerda p/ direita | Alvorada rosa-dourada, névoa | Título + marca d'água | Voz entra no 1º segundo (sem silêncio inicial), trilha grave baixa |
| 2 | 0:03–0:06 | Uma onça-pintada ("Cicatriz") marca a margem, olha para a água | Zoom in lento no rosto | Contraluz dourado, sombras suaves | Etiqueta **ONÇA-PINTADA** | Frase do gancho (a água/o território é dela) |
| 3 | 0:06–0:09 | Rio de cima (plongée), um banco de areia com uma ninhada | Descida vertical + giro leve | Sol baixo | Local: **RIO NEGRO · AMAZONAS · BRASIL** | — |
| 4 | 0:09–0:12 | Close em ovos na vegetação úmida | Zoom in | Luz filtrada pela mata | — | Pausa dramática só na voz (não há silêncio) |
| 5 | 0:12–0:16 | **O ovo racha**: olho do filhote aparece | Close fixo (único plano parado do bloco) | Quente, foco raso | — | Primeiro "pico" de graves (subgrave leve) |
| 6 | 0:16–0:20 | Filhote sai, **Purus** 40 cm | Câmera baixa, na altura do bicho; pan | Amanhecer | **"VOCÊ É UM PURUSSAURUS"** (cartela curta) | — |
| 7 | 0:20–0:24 | Tabela-cartão: ilustração do bicho adulto + "EXTINTO HÁ ~X MILHÕES DE ANOS" `[verificar]` | Zoom out revelando escala | Fundo creme limpo | Cartão tipo ficha | — |
| 8 | 0:24–0:27 | Comparação: Purus ao lado de uma **régua escolar** | Pan rápido | Neutra | Régua com cota "40 CM" | — |
| 9 | 0:27–0:30 | Gafanhoto/inseto no caniço, Purus o devora | Zoom in rápido | Sol nascente | — | Promessa final do gancho: "você vai crescer — e a regra um é…" |

## Blocos 1–7: vida por idades (cada um ≈ 1 min ≈ 18 cortes)

| Bloco | Tempo | Idade / tamanho | Cena e conflito | Imagens-chave (planos) | Câmera dominante | Luz |
|---|---|---|---|---|---|---|
| 1 | 0:30–1:30 | **Idade 0–1** · 40 cm → 60 cm (régua → taco de beisebol) | Primeira ameaça: ave pernalta (garça/jaburu) bica o filhote; aprende a esperar no fundo | Bico entrando na água; mergulho no barro; corte para "1 em 100 sobrevive" (cartão com 100 ícones, 99 riscados `[verificar]`) | Zoom in no bico; pan descendo | Sol da manhã, reflexos |
| 2 | 1:30–2:30 | **Idade 2** · ~1,2 m (violão) | **Sensores na pele do focinho**; ele caça no escuro; vê pegadas de onça | Close do focinho; peixe toca o lábio; pegada de onça numa margem | Pan sobre a margem; close fixo no focinho | Sol alto, sombras curtas |
| 3 | 2:30–3:30 | **Idade 3–4** · 2–3 m | **Turistas de canoa**; a menina fotografa o nariz; guia diz que não há mais jacarés assim | Canoa com bonecos coloridos, menina aponta, foto (flash); cartão com a pergunta científica "para que serve este detalhe?" `[verificar]` | Zoom out da canoa; plano subjetivo do bicho | Meio-dia luminoso |
| 4 | 3:30–4:30 | **Idade 5** · ~4 m (carro pequeno) | **Seca/cheia:** o rio muda; ele atravessa o Pantanal para outro lago | Mapa 3D da bacia com seta, rótulo de local; peixes presos em poça; capivaras | Plongée/mapa → câmera baixa | Entardecer laranja |
| 5 | 4:30–6:00 | **Idade 7–10** · 6–8 m | **Primeira derrota** para a onça "Cicatriz": cicatriz na cauda; **Regra 1** | Close da pata, mordida, cauda sangrando levemente (sem gore); título "REGRA UM" | Pan rápido, cortes de 1–2 s (ação) | Crepúsculo, azul-roxo |
| 6 | 6:00–8:00 | **Idade 12** · 9–10 m (caminhão) `[verificar]` | **Seca severa / queimada / chuva forte**: o ambiente humano entra (ponte, pescadores, barco); **Regra 2** | Pescador de barco vê "um tronco que abre o olho"; jornal da região; cartão de dados "SURVIVAL TEST" (tamanho, mordida, velocidade) | Zoom in no olho; pan na ponte | Noite com chuva |
| 7 | 8:00–9:30 | **Idade 20+** · 11–12 m `[verificar]` | **Volta ao território de "Cicatriz"** e vence; **Regra 3** | Confronto na margem; o bicho ruge, a água dança; "Cicatriz" recua | Zoom in + câmera orbital lenta | Amanhecer de novo (fecha o ciclo) |

## Bloco 8: Mistério e fechamento (9:30–10:30) ≈ 18 cortes

| # | Tempo | Imagem | Câmera | Elemento |
|---|---|---|---|---|
| 1 | 9:30–9:45 | Esqueleto/fóssil no museu, bonecos olhando | Pan + zoom in | "Ninguém sabe…" (2 dúvidas reais da ciência sobre o bicho `[verificar]`) |
| 2 | 9:45–10:00 | Mapa do mundo com o ponto da descoberta | Plongée | Local + ano de descoberta `[verificar]` |
| 3 | 10:00–10:15 | A menina da canoa agora é cientista, foto na parede | Zoom in na foto | Eco do 1º plano |
| 4 | 10:15–10:30 | Mesmo plano de abertura (rio, amanhecer) mas a água salta **pelo seu bicho** | Pan inverso ao 1º plano | Frase final invertida |
| Fim | 10:30 | Tela "QUAL CRIATURA DEVE NASCER HOJE? / DIGA NOS COMENTÁRIOS" com 3 silhuetas (1 com "?") + botões Comentar/Curtir/Inscrever-se | Parada | Fade-out de 3–4 s |

## Como produzir no seu pipeline (`editor/` + `whisper/`)

1. **Roteiro** em `roteiros/` (1.700 palavras, ~160 pal./min), cada fato com fonte.
2. **Narração** em `audio/` (voz grave, −14 LUFS, sem silêncio entre frases).
3. **WhisperX** (`whisper/transcrever.py`) → tempo de cada palavra → define **onde cortar** (um corte a cada ≈ 3,3 s) e a **legenda palavra a palavra**.
4. **Imagens** de cada plano (3D estilizado, ficha do personagem acima) em `videos/<tema>/`.
5. **Remotion** (`editor/`): cada plano = `<Sequence>` de ≈ 100 quadros (30 fps) com movimento programado (≈ 35% zoom in, 50% pan, 12% zoom out), rótulos `IDADE`, cartões, marca d'água e fade-out final.
6. Capa em `thumbs/` (no estilo do canal-modelo: câmera de trilha noturna, 2 palavras em caixa alta; faça a sua versão própria, por exemplo, outro tipo de moldura e outra cor de destaque).
