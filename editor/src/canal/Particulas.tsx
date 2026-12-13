// Camada Three.js: poeira/pólen flutuando na luz (dá profundidade e "ar" à imagem parada).
// Determinística: a posição de cada partícula é função do quadro, então renderiza igual em qualquer máquina.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {ThreeCanvas} from '@remotion/three';
import {random, useCurrentFrame, useVideoConfig} from 'remotion';

const N = 420;

const texturaPonto = () => {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.35, 'rgba(255,255,255,0.55)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
};

const Nuvem: React.FC<{cor: string; deriva: [number, number]; intensidade: number; semente: string}> = ({
  cor, deriva, intensidade, semente,
}) => {
  const f = useCurrentFrame();
  const base = useMemo(
    () =>
      Array.from({length: N}, (_, i) => ({
        x: random(`${semente}x${i}`) * 32 - 16,
        y: random(`${semente}y${i}`) * 18 - 9,
        z: random(`${semente}z${i}`) * 14 - 10,
        vx: (random(`${semente}vx${i}`) - 0.5) * 0.02,
        vy: (random(`${semente}vy${i}`) - 0.3) * 0.012,
        fase: random(`${semente}f${i}`) * Math.PI * 2,
      })),
    [semente],
  );
  const geo = useMemo(() => new THREE.BufferGeometry(), []);
  const mat = useMemo(
    () =>
      new THREE.PointsMaterial({
        size: 0.28,
        map: texturaPonto(),
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true,
      }),
    [],
  );
  const pos = new Float32Array(N * 3);
  base.forEach((p, i) => {
    let x = p.x + (p.vx + deriva[0]) * f + Math.sin(f / 40 + p.fase) * 0.15;
    let y = p.y + (p.vy + deriva[1]) * f + Math.cos(f / 55 + p.fase) * 0.1;
    x = ((((x + 16) % 32) + 32) % 32) - 16;
    y = ((((y + 9) % 18) + 18) % 18) - 9;
    pos.set([x, y, p.z], i * 3);
  });
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  mat.color = new THREE.Color(cor);
  mat.opacity = intensidade * (0.85 + 0.15 * Math.sin(f / 9));
  return <points geometry={geo} material={mat} />;
};

export const Particulas: React.FC<{cor?: string; deriva?: [number, number]; intensidade?: number; semente?: string}> = ({
  cor = '#ffe2a8', deriva = [0.004, 0.002], intensidade = 0.8, semente = 'a',
}) => {
  const {width, height} = useVideoConfig();
  return (
    <ThreeCanvas width={width} height={height} camera={{fov: 40, position: [0, 0, 12]}} gl={{alpha: true}}
      style={{position: 'absolute', inset: 0, mixBlendMode: 'screen'}}>
      <Nuvem cor={cor} deriva={deriva} intensidade={intensidade} semente={semente} />
    </ThreeCanvas>
  );
};
