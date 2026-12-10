export type TrainingMethod = 'full' | 'lora' | 'qlora';
export type OptimizerId = 'adamw-fp32' | 'adamw-8bit' | 'sgd-momentum' | 'sgd';
export type TrainingPrecision = 'bf16-mixed' | 'fp16-mixed' | 'fp32';

export interface TrainingMemoryInput {
  paramsBillion: number;
  method: TrainingMethod;
  precision: TrainingPrecision;
  optimizer: OptimizerId;
  /** Fraction of parameters trained when using LoRA / QLoRA (e.g. 0.02 = 2%). */
  trainablePercent: number;
  /** Extra fraction on top of weights + states for activations and framework overhead. */
  overheadPercent: number;
}

export interface TrainingMemoryEstimate {
  weightsGib: number;
  gradientsGib: number;
  optimizerGib: number;
  masterWeightsGib: number;
  overheadGib: number;
  totalGib: number;
  trainableParamsMillion: number;
}

const GIB = 1024 ** 3;

export const OPTIMIZERS: Record<OptimizerId, { label: string; bytesPerTrainableParam: number }> = {
  'adamw-fp32': { label: 'AdamW (FP32 states)', bytesPerTrainableParam: 8 },
  'adamw-8bit': { label: 'AdamW (8-bit states)', bytesPerTrainableParam: 2 },
  'sgd-momentum': { label: 'SGD with momentum (FP32)', bytesPerTrainableParam: 4 },
  sgd: { label: 'SGD (no state)', bytesPerTrainableParam: 0 },
};

export const TRAINING_METHODS: Record<TrainingMethod, { label: string; note: string }> = {
  full: {
    label: 'Full fine-tuning',
    note: 'Every model parameter receives gradients and optimizer states.',
  },
  lora: {
    label: 'LoRA (16-bit base)',
    note: 'Frozen base weights stay in 16-bit; only adapter weights have gradients and optimizer states.',
  },
  qlora: {
    label: 'QLoRA (4-bit base)',
    note: 'Frozen base weights are quantized to 4-bit (~0.5 bytes/param); adapters train in 16-bit.',
  },
};

export function estimateTrainingMemory(input: TrainingMemoryInput): TrainingMemoryEstimate {
  const totalParams = Math.max(0, input.paramsBillion) * 1e9;
  const trainableFraction =
    input.method === 'full' ? 1 : Math.max(0.0001, Math.min(1, input.trainablePercent / 100));
  const trainableParams = totalParams * trainableFraction;

  const isMixed = input.precision !== 'fp32';
  const baseWeightBytesPerParam =
    input.method === 'qlora' ? 0.5 : input.method === 'lora' ? 2 : isMixed ? 2 : 4;

  const adapterWeightBytes = input.method === 'full' ? 0 : trainableParams * (isMixed ? 2 : 4);
  const weightsBytes = totalParams * baseWeightBytesPerParam + adapterWeightBytes;

  const gradBytesPerParam = isMixed ? 2 : 4;
  const gradientsBytes = trainableParams * gradBytesPerParam;

  // Mixed-precision training with FP32 optimizer keeps FP32 master copies of trainable weights
  const keepsMasterWeights = isMixed && input.optimizer !== 'adamw-8bit' && input.optimizer !== 'sgd';
  const masterWeightsBytes = keepsMasterWeights ? trainableParams * 4 : 0;

  const optimizerBytes = trainableParams * OPTIMIZERS[input.optimizer].bytesPerTrainableParam;

  const subtotal = weightsBytes + gradientsBytes + masterWeightsBytes + optimizerBytes;
  const overheadFraction = Math.max(0, input.overheadPercent / 100);
  const overheadBytes = subtotal * overheadFraction;
  const totalBytes = subtotal + overheadBytes;

  return {
    weightsGib: weightsBytes / GIB,
    gradientsGib: gradientsBytes / GIB,
    optimizerGib: optimizerBytes / GIB,
    masterWeightsGib: masterWeightsBytes / GIB,
    overheadGib: overheadBytes / GIB,
    totalGib: totalBytes / GIB,
    trainableParamsMillion: trainableParams / 1e6,
  };
}

export const TRAINING_GPU_TARGETS = [
  { label: '1× 24 GiB', gib: 24 },
  { label: '1× 48 GiB', gib: 48 },
  { label: '1× 80 GiB', gib: 80 },
  { label: '4× 80 GiB', gib: 320 },
  { label: '8× 80 GiB', gib: 640 },
] as const;
