import { useMemo, useState } from 'react';
import {
  OPTIMIZERS,
  TRAINING_GPU_TARGETS,
  TRAINING_METHODS,
  estimateTrainingMemory,
  type OptimizerId,
  type TrainingMethod,
  type TrainingPrecision,
} from '../../../lib/tools/trainingMemory';
import { NumberField, Segmented, SelectField, Stat } from '../ui';

function gib(value: number): string {
  return `${value.toFixed(2)} GiB`;
}

export default function TrainingMemory() {
  const [paramsBillion, setParamsBillion] = useState(8);
  const [method, setMethod] = useState<TrainingMethod>('lora');
  const [precision, setPrecision] = useState<TrainingPrecision>('bf16-mixed');
  const [optimizer, setOptimizer] = useState<OptimizerId>('adamw-fp32');
  const [trainablePercent, setTrainablePercent] = useState(2);
  const [overheadPercent, setOverheadPercent] = useState(20);

  const estimate = useMemo(
    () =>
      estimateTrainingMemory({
        paramsBillion,
        method,
        precision,
        optimizer,
        trainablePercent,
        overheadPercent,
      }),
    [method, optimizer, overheadPercent, paramsBillion, precision, trainablePercent],
  );

  return (
    <div className="grid gap-5">
      <p className="rounded-lg border border-warn/40 bg-warn-soft px-3 py-2 text-sm">
        Estimate only. Activation memory depends heavily on batch size, sequence length, and gradient checkpointing, so treat the overhead slider as a rough planning margin.
      </p>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented
          label="Training method"
          value={method}
          onChange={setMethod}
          options={Object.entries(TRAINING_METHODS).map(([value, item]) => ({
            value: value as TrainingMethod,
            label: item.label,
          }))}
        />
      </div>
      <p className="text-sm text-muted">{TRAINING_METHODS[method].note}</p>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <NumberField
          label="Model parameters (billions)"
          value={paramsBillion}
          min={0.1}
          max={1000}
          step={0.1}
          onChange={setParamsBillion}
        />
        <SelectField
          label="Precision"
          value={precision}
          onChange={(v) => setPrecision(v as TrainingPrecision)}
          options={[
            { value: 'bf16-mixed', label: 'BF16 mixed precision' },
            { value: 'fp16-mixed', label: 'FP16 mixed precision' },
            { value: 'fp32', label: 'FP32 full precision' },
          ]}
        />
        <SelectField
          label="Optimizer"
          value={optimizer}
          onChange={(v) => setOptimizer(v as OptimizerId)}
          options={Object.entries(OPTIMIZERS).map(([value, item]) => ({ value, label: item.label }))}
        />
        {method !== 'full' ? (
          <NumberField
            label="Trainable adapter share (%)"
            value={trainablePercent}
            min={0.05}
            max={50}
            step={0.1}
            onChange={setTrainablePercent}
          />
        ) : null}
        <NumberField
          label="Activations & framework margin (%)"
          value={overheadPercent}
          min={0}
          max={100}
          onChange={setOverheadPercent}
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <Stat label="Weights" value={gib(estimate.weightsGib)} />
        <Stat label="Gradients" value={gib(estimate.gradientsGib)} />
        <Stat label="Optimizer + master" value={gib(estimate.optimizerGib + estimate.masterWeightsGib)} />
        <Stat label="Margin" value={gib(estimate.overheadGib)} />
        <Stat label="Total estimate" value={gib(estimate.totalGib)} />
      </div>

      <p className="text-sm text-muted">
        Trainable parameters: <span className="font-mono text-ink">{estimate.trainableParamsMillion.toFixed(1)}M</span>
      </p>

      <ul className="flex flex-wrap gap-2 text-sm">
        {TRAINING_GPU_TARGETS.map((target) => {
          const fits = estimate.totalGib <= target.gib;
          return (
            <li
              key={target.label}
              className={`rounded-full border px-3 py-1 ${fits ? 'border-ok/50 bg-ok-soft' : 'border-line text-muted'}`}
            >
              {target.label} {fits ? 'fits' : 'over'}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
