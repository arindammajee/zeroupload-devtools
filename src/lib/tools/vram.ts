export const PRECISIONS = {
  fp32: { bytes: 4, label: 'FP32' },
  fp16: { bytes: 2, label: 'FP16' },
  bf16: { bytes: 2, label: 'BF16' },
  fp8: { bytes: 1, label: 'FP8' },
  int8: { bytes: 1, label: 'INT8' },
  int4: { bytes: 0.5, label: 'INT4' },
} as const;

export type PrecisionId = keyof typeof PRECISIONS;

export interface ArchSketch {
  id: string;
  label: string;
  paramsBillion: number;
  layers: number;
  kvHeads: number;
  headDim: number;
  note: string;
}

export const ARCH_SKETCHES: ArchSketch[] = [
  {
    id: 'custom',
    label: 'Custom',
    paramsBillion: 8,
    layers: 32,
    kvHeads: 8,
    headDim: 128,
    note: 'Edit every field. The sketch is only a starting point.',
  },
  {
    id: 'small-1b',
    label: '1B class',
    paramsBillion: 1,
    layers: 16,
    kvHeads: 8,
    headDim: 64,
    note: 'A small Llama-like layout: 16 layers and a head dimension of 64. Not a checkpoint spec.',
  },
  {
    id: 'mistral-7b',
    label: '7B class',
    paramsBillion: 7,
    layers: 32,
    kvHeads: 8,
    headDim: 128,
    note: 'A Mistral-like 7B layout: 32 layers, 8 key/value heads, head dimension 128.',
  },
  {
    id: 'llama-8b',
    label: '8B class',
    paramsBillion: 8,
    layers: 32,
    kvHeads: 8,
    headDim: 128,
    note: 'A Llama 3.1 8B-like layout: 32 layers, 8 key/value heads, head dimension 128.',
  },
  {
    id: 'llama-70b',
    label: '70B class',
    paramsBillion: 70,
    layers: 80,
    kvHeads: 8,
    headDim: 128,
    note: 'A Llama 3.1 70B-like layout: 80 layers, 8 key/value heads, head dimension 128.',
  },
];

export interface VramInput {
  paramsBillion: number;
  precision: PrecisionId;
  contextLength: number;
  batchSize: number;
  layers: number;
  kvHeads: number;
  headDim: number;
  overheadFraction: number;
}

export interface VramEstimate {
  weightsBytes: number;
  kvBytes: number;
  overheadBytes: number;
  totalBytes: number;
  weightsGib: number;
  kvGib: number;
  overheadGib: number;
  totalGib: number;
}

const GIB = 1024 ** 3;

export function estimateVram(input: VramInput): VramEstimate {
  const bytes = PRECISIONS[input.precision].bytes;
  const params = Math.max(0, input.paramsBillion) * 1e9;
  const layers = Math.max(0, input.layers);
  const kvHeads = Math.max(0, input.kvHeads);
  const headDim = Math.max(0, input.headDim);
  const context = Math.max(0, input.contextLength);
  const batch = Math.max(0, input.batchSize);
  const overheadFraction = Math.max(0, input.overheadFraction);
  const weightsBytes = params * bytes;
  const kvBytes = 2 * layers * kvHeads * headDim * context * batch * bytes;
  const overheadBytes = weightsBytes * overheadFraction;
  const totalBytes = weightsBytes + kvBytes + overheadBytes;
  return {
    weightsBytes,
    kvBytes,
    overheadBytes,
    totalBytes,
    weightsGib: weightsBytes / GIB,
    kvGib: kvBytes / GIB,
    overheadGib: overheadBytes / GIB,
    totalGib: totalBytes / GIB,
  };
}

export const GPU_SIZES_GIB = [8, 12, 16, 24, 40, 48, 80];

export function fitsGpu(totalGib: number, gpuGib: number): boolean {
  return totalGib <= gpuGib;
}
