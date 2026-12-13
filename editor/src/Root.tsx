import React from 'react';
import {Composition} from 'remotion';
import {Teste} from './Teste';

export const FPS = 30;
export const WIDTH = 1920;
export const HEIGHT = 1080;

export const Root: React.FC = () => {
  return (
    <Composition
      id="Teste"
      component={Teste}
      durationInFrames={3 * FPS}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
  );
};
