import type { Pipeline } from '@/PipelineBuilder/PipelineBuilder.types';
import { nodeAppPipeline } from './nodeAppPipeline';
import { monorepoFanoutPipeline } from './monorepoFanoutPipeline';
import { conditionalDeployPipeline } from './conditionalDeployPipeline';

export const PRESETS = {
  'Node.js app': nodeAppPipeline,
  'Monorepo with fan-out tests': monorepoFanoutPipeline,
  'Conditional deploy': conditionalDeployPipeline,
} satisfies Record<string, Pipeline>;

export type PresetName = keyof typeof PRESETS;
