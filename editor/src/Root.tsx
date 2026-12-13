import React from 'react';
import {Composition} from 'remotion';
import {Teste} from './Teste';
import {DURACAO} from './comum/narracao';
import {Gancho} from './canal/Gancho';

export const FPS = 30;
export const WIDTH = 1920;
export const HEIGHT = 1080;

export const Root: React.FC = () => {
  return (
    <>
      <Composition id="Teste" component={Teste} durationInFrames={3 * FPS} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="Purussaurus-Gancho" component={Gancho} durationInFrames={DURACAO} fps={FPS} width={WIDTH} height={HEIGHT} />
    </>
  );
};
