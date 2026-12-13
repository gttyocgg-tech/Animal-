// GANCHO (0:00–0:20) "E se um Purussaurus nascesse hoje?" no estilo visual do canal modelo (fase 3D):
// imagem 3D estilizada + câmera sempre em movimento (pan ~50%, zoom in ~35%, zoom out ~12%),
// corte a cada ~2–3 s, luz por hora do dia, poeira na luz (Three.js), rótulos curtos, sem legenda corrida.
import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {loadFont} from '@remotion/google-fonts/Montserrat';
import {AUDIO, DURACAO, quadroFrase, quadroPalavra} from '../comum/narracao';
import {Particulas} from './Particulas';

const {fontFamily} = loadFont('normal', {weights: ['700', '800'], subsets: ['latin', 'latin-ext']});

const AMARELO = '#ffd23f';
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

type Cam = {s: number; x?: number; y?: number; r?: number};
type Rotulo =
  | {tipo: 'titulo'; texto: string}
  | {tipo: 'etiqueta'; texto: string; x: number; y: number}
  | {tipo: 'local'; texto: string}
  | {tipo: 'idade'; idade: string; texto: string}
  | {tipo: 'cartela'; texto: string};

type Plano = {
  img: string;
  ini: number;
  fim: number;
  de: Cam;
  para: Cam;
  luz?: 'amanhecer' | 'dia' | 'entardecer';
  poeira?: {cor: string; intensidade: number};
  rotulos?: Rotulo[];
};

// ---------- câmera sobre a imagem ----------
const Camera: React.FC<{p: Plano}> = ({p}) => {
  const f = useCurrentFrame(); // relativo ao início do plano (dentro de <Sequence>)
  const dur = p.fim - p.ini;
  const t = interpolate(f, [0, dur], [0, 1], {...cl, easing: Easing.inOut(Easing.sin)});
  const v = (a?: number, b?: number) => (a ?? 0) + ((b ?? 0) - (a ?? 0)) * t;
  const s = v(p.de.s, p.para.s);
  return (
    <AbsoluteFill style={{overflow: 'hidden', backgroundColor: '#000'}}>
      <Img src={staticFile(`purussaurus/${p.img}.jpg`)}
        style={{width: '100%', height: '100%', objectFit: 'cover',
          transform: `scale(${s}) translate(${v(p.de.x, p.para.x)}%, ${v(p.de.y, p.para.y)}%) rotate(${v(p.de.r, p.para.r)}deg)`}} />
    </AbsoluteFill>
  );
};

// raios de sol suaves (god rays) por cima da imagem
const Raios: React.FC<{tipo: NonNullable<Plano['luz']>}> = ({tipo}) => {
  const f = useCurrentFrame();
  const cor = tipo === 'entardecer' ? '255,150,90' : tipo === 'amanhecer' ? '255,210,150' : '255,245,220';
  const op = (tipo === 'dia' ? 0.12 : 0.22) * (0.85 + 0.15 * Math.sin(f / 14));
  return (
    <AbsoluteFill style={{mixBlendMode: 'screen', opacity: op, pointerEvents: 'none',
      background: `repeating-linear-gradient(${112 + Math.sin(f / 60) * 2}deg, rgba(${cor},0.0) 0px, rgba(${cor},0.55) 40px, rgba(${cor},0.0) 120px, rgba(${cor},0.0) 210px)`,
      WebkitMaskImage: 'radial-gradient(ellipse 70% 80% at 80% 0%, #000 0%, transparent 75%)',
      maskImage: 'radial-gradient(ellipse 70% 80% at 80% 0%, #000 0%, transparent 75%)'}} />
  );
};

// ---------- rótulos ----------
const entrada = (f: number, atraso = 0) => interpolate(f - atraso, [0, 8], [0, 1], {...cl, easing: Easing.out(Easing.cubic)});
const sombra = '0 3px 10px rgba(0,0,0,0.55)';

const RotuloView: React.FC<{r: Rotulo; dur: number}> = ({r, dur}) => {
  const f = useCurrentFrame();
  const e = entrada(f, 4);
  const saida = interpolate(f, [dur - 6, dur], [1, 0], cl);
  const op = Math.min(e, saida);
  const base: React.CSSProperties = {position: 'absolute', fontFamily, color: '#fff', textShadow: sombra, opacity: op};
  switch (r.tipo) {
    case 'titulo':
      return (
        <div style={{...base, left: 70, top: 60, fontSize: 56, fontWeight: 800, lineHeight: 1.05, maxWidth: 900,
          transform: `translateY(${(1 - e) * -20}px)`}}>
          {r.texto}
        </div>
      );
    case 'etiqueta':
      return (
        <div style={{...base, left: r.x, top: r.y, display: 'flex', alignItems: 'center', gap: 14, transform: `translateX(${(1 - e) * -30}px)`}}>
          <div style={{width: 8, height: 52, background: AMARELO, borderRadius: 2}} />
          <div style={{fontSize: 40, fontWeight: 800, letterSpacing: 1.5, background: 'rgba(0,0,0,0.38)', padding: '6px 18px', borderRadius: 6}}>
            {r.texto}
          </div>
        </div>
      );
    case 'local':
      return (
        <div style={{...base, left: 70, bottom: 64, fontSize: 30, fontWeight: 700, letterSpacing: 4}}>
          <span style={{color: AMARELO}}>●</span> {r.texto}
        </div>
      );
    case 'idade':
      return (
        <div style={{...base, right: 70, top: 60, textAlign: 'right', transform: `translateY(${(1 - e) * -16}px)`}}>
          <div style={{fontSize: 64, fontWeight: 800, color: AMARELO}}>{r.idade}</div>
          <div style={{fontSize: 36, fontWeight: 700}}>{r.texto}</div>
        </div>
      );
    case 'cartela':
      return (
        <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 110, opacity: op}}>
          <div style={{fontFamily, fontWeight: 800, fontSize: 84, color: '#fff', textShadow: sombra,
            transform: `scale(${0.9 + 0.1 * e})`, letterSpacing: 2}}>
            {r.texto.split(' ').map((w, i, arr) => (
              <span key={i} style={{color: i === arr.length - 1 ? AMARELO : '#fff'}}>{w}{i < arr.length - 1 ? ' ' : ''}</span>
            ))}
          </div>
        </AbsoluteFill>
      );
  }
};

// ---------- roteiro de planos (cada corte cai na virada de frase) ----------
const F = (n: number) => quadroFrase(n);
const RACHA = quadroPalavra('rachar') - 3;

const PLANOS: Plano[] = [
  {img: '01_rio_negro_amanhecer', ini: 0, fim: F(1), de: {s: 1.18, x: -6}, para: {s: 1.18, x: 5, y: -1}, luz: 'amanhecer',
    poeira: {cor: '#ffd9a0', intensidade: 0.8}, rotulos: [{tipo: 'titulo', texto: 'E SE UM PURUSSAURUS NASCESSE HOJE?'}]},
  {img: '02_onca_cicatriz', ini: F(1), fim: F(2), de: {s: 1.05}, para: {s: 1.3, x: -7, y: 5}, luz: 'amanhecer',
    poeira: {cor: '#ffe2b0', intensidade: 0.7}, rotulos: [{tipo: 'etiqueta', texto: 'ONÇA-PINTADA', x: 90, y: 760}]},
  {img: '03_praia_ovos_aerea', ini: F(2), fim: F(3), de: {s: 1.25, y: 6, r: -2}, para: {s: 1.12, y: -5, r: 1},
    poeira: {cor: '#ffe9c0', intensidade: 0.35}, rotulos: [{tipo: 'local', texto: 'RIO NEGRO · AMAZONAS · BRASIL'}]},
  {img: '04_ovos_closeup', ini: F(3), fim: RACHA, de: {s: 1.05}, para: {s: 1.25, x: 2, y: -3}, luz: 'dia',
    poeira: {cor: '#fff0c8', intensidade: 0.6}},
  {img: '05_ovo_rachando_olho', ini: RACHA, fim: F(4), de: {s: 1.08}, para: {s: 1.12, x: 1}, luz: 'amanhecer',
    poeira: {cor: '#ffd9a0', intensidade: 0.5}},
  {img: '05_ovo_rachando_olho', ini: F(4), fim: F(5), de: {s: 1.6, x: 8, y: 8}, para: {s: 1.85, x: 9, y: 9},
    poeira: {cor: '#ffd9a0', intensidade: 0.4}},
  {img: '06_filhote_regua', ini: F(5), fim: F(6), de: {s: 1.5, x: -6, y: 14}, para: {s: 1.5, x: -11, y: 14}, luz: 'amanhecer',
    poeira: {cor: '#ffd9a0', intensidade: 0.6}, rotulos: [{tipo: 'cartela', texto: 'VOCÊ É UM PURUSSAURUS'}]},
  {img: '15_museu_cranio', ini: F(6), fim: F(7), de: {s: 1.45, x: -4, y: 6}, para: {s: 1.04},
    poeira: {cor: '#fff3dc', intensidade: 0.3}, rotulos: [{tipo: 'etiqueta', texto: 'EXTINTO HÁ MILHÕES DE ANOS', x: 90, y: 80}]},
  {img: '06_filhote_regua', ini: F(7), fim: F(8), de: {s: 1.3, y: -8}, para: {s: 1.02}, luz: 'amanhecer',
    poeira: {cor: '#ffd9a0', intensidade: 0.6}, rotulos: [{tipo: 'idade', idade: 'IDADE 0', texto: 'você cabe numa régua'}]},
  {img: '11_onca_vs_jacare', ini: F(8), fim: DURACAO, de: {s: 1.05}, para: {s: 1.25, x: 6, y: 4}, luz: 'entardecer',
    poeira: {cor: '#ffb08a', intensidade: 0.5}, rotulos: [{tipo: 'etiqueta', texto: 'O RIVAL', x: 90, y: 760}]},
];

export const Gancho: React.FC = () => {
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <Audio src={staticFile(AUDIO)} />
      <Audio src={staticFile('teste/sfx/trilha_grave.wav')} volume={(f) => interpolate(f, [0, 10, DURACAO - 20, DURACAO], [0, 0.32, 0.32, 0.15], cl)} />
      <Sequence from={RACHA} durationInFrames={40}><Audio src={staticFile('teste/sfx/impacto_grave.wav')} volume={0.7} /></Sequence>
      {PLANOS.map((p, i) => (
        <Sequence key={i} from={p.ini} durationInFrames={p.fim - p.ini}>
          <Camera p={p} />
          {p.luz && <Raios tipo={p.luz} />}
          {p.poeira && <Particulas cor={p.poeira.cor} intensidade={p.poeira.intensidade} semente={`p${i}`}
            deriva={[p.para.x !== undefined && (p.para.x ?? 0) > (p.de.x ?? 0) ? -0.006 : 0.006, 0.002]} />}
          {p.rotulos?.map((r, k) => <RotuloView key={k} r={r} dur={p.fim - p.ini} />)}
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const PLANOS_GANCHO = PLANOS;
