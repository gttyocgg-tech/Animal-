// Tempos da narração de teste (gancho do Purussaurus, 20 s), vindos do WhisperX
// já alinhados ao texto do roteiro (whisper/alinhar_roteiro.py).
import palavrasJson from '../dados/purussaurus_gancho.json';

export const FPS = 30;
export const DURACAO_S = 20;
export const DURACAO = DURACAO_S * FPS;
export const AUDIO = 'teste/purussaurus_gancho.wav';

export type Palavra = {palavra: string; inicio: number; fim: number};
export type Frase = {texto: string; inicio: number; fim: number; palavras: Palavra[]};

export const PALAVRAS = palavrasJson as Palavra[];

// Frases = palavras até um ponto final.
export const FRASES: Frase[] = (() => {
  const out: Frase[] = [];
  let atual: Palavra[] = [];
  for (const p of PALAVRAS) {
    atual.push(p);
    if (/[.!?]$/.test(p.palavra)) {
      out.push({
        texto: atual.map((w) => w.palavra).join(' '),
        inicio: atual[0].inicio,
        fim: p.fim,
        palavras: atual,
      });
      atual = [];
    }
  }
  return out;
})();

/** Quadro (30 fps) em que a frase n começa. Usa um pequeno avanço para o corte cair antes da fala. */
export const quadroFrase = (n: number, avanco = 0.15) =>
  n <= 0 ? 0 : Math.round((FRASES[n].inicio - avanco) * FPS);

/** Quadro em que a palavra (primeira ocorrência após `depoisDe` s) começa. */
export const quadroPalavra = (texto: string, depoisDe = 0) => {
  const alvo = texto.toLowerCase();
  const p = PALAVRAS.find(
    (w) => w.inicio >= depoisDe && w.palavra.toLowerCase().replace(/[.,!?]/g, '') === alvo,
  );
  return p ? Math.round(p.inicio * FPS) : 0;
};
