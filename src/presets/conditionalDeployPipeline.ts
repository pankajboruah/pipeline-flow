import { definePreset, makeEdge, makeNode } from './presetHelpers';

export const conditionalDeployPipeline = definePreset(
  [
    makeNode('trigger', 'trigger', { x: 40, y: 150 }),
    makeNode('build', 'build', { x: 320, y: 150 }),
    makeNode('conditional', 'conditional', { x: 600, y: 150 }),
    makeNode('deploy', 'deploy', { x: 900, y: 80 }, 'Deploy to prod'),
  ],
  [
    makeEdge('trigger', 'build'),
    makeEdge('build', 'conditional'),
    makeEdge('conditional', 'deploy', 'true'),
  ]
);
