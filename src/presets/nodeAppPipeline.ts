import { definePreset, makeEdge, makeNode } from './presetHelpers';

export const nodeAppPipeline = definePreset(
  [
    makeNode('trigger', 'trigger', { x: 40, y: 150 }),
    makeNode('build', 'build', { x: 320, y: 150 }),
    makeNode('test', 'test', { x: 600, y: 150 }),
    makeNode('deploy', 'deploy', { x: 880, y: 150 }),
  ],
  [makeEdge('trigger', 'build'), makeEdge('build', 'test'), makeEdge('test', 'deploy')]
);
