import React from 'react';
import { Composition } from 'remotion';
import { MotionLab } from './scenes';

export const RemotionRoot: React.FC = () => (
  <Composition
    id="MotionLab"
    component={MotionLab}
    durationInFrames={507}
    fps={30}
    width={1080}
    height={1920}
  />
);
