import { definePreset, makeEdge, makeNode } from './presetHelpers';

export const monorepoFanoutPipeline = definePreset(
  [
    makeNode('trigger', 'trigger', { x: 40, y: 200 }),
    makeNode('build', 'build', { x: 320, y: 200 }),
    makeNode('parallel', 'parallel', { x: 600, y: 200 }),
    makeNode('test-unit', 'test', { x: 880, y: 60 }, 'Unit tests'),
    makeNode('test-integration', 'test', { x: 880, y: 200 }, 'Integration tests'),
    makeNode('test-e2e', 'test', { x: 880, y: 340 }, 'E2E tests'),
    makeNode('deploy', 'deploy', { x: 1160, y: 200 }),
  ],
  [
    makeEdge('trigger', 'build'),
    makeEdge('build', 'parallel'),
    makeEdge('parallel', 'test-unit'),
    makeEdge('parallel', 'test-integration'),
    makeEdge('parallel', 'test-e2e'),
    makeEdge('test-unit', 'deploy'),
    makeEdge('test-integration', 'deploy'),
    makeEdge('test-e2e', 'deploy'),
  ]
);
