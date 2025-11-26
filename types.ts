export enum TargetModel {
  FLUX = 'Flux',
  MIDJOURNEY = 'Midjourney',
  JIMENG = 'Jimeng (即梦)',
  QWEN = 'Qwen (通义万相)'
}

export interface PromptResult {
  chinese: string;
  english: string;
}

export interface PromptResponseSchema {
  chinese: string;
  english: string;
}
