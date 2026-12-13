import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';

export const Teste: React.FC = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const opacity = interpolate(frame, [0, 15, durationInFrames - 15, durationInFrames], [0, 1, 1, 0]);
  const scale = interpolate(frame, [0, durationInFrames], [0.9, 1.05]);
  return (
    <AbsoluteFill style={{backgroundColor: '#0b0b10', justifyContent: 'center', alignItems: 'center'}}>
      <h1 style={{color: '#fff', fontFamily: 'sans-serif', fontSize: 140, opacity, transform: `scale(${scale})`}}>
        Fábrica de vídeos
      </h1>
    </AbsoluteFill>
  );
};
