import { Composition } from 'remotion';
import { Demo, DEMO_FRAMES } from './Demo';
import { FPS, HEIGHT, WIDTH } from './timeline';

export function RemotionRoot() {
  return (
    <Composition
      id="Demo"
      component={Demo}
      durationInFrames={DEMO_FRAMES}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
  );
}
