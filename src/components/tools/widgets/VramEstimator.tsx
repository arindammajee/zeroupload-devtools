import { useMemo, useState } from 'react';
import {
  ARCH_SKETCHES,
  GPU_SIZES_GIB,
  PRECISIONS,
  estimateVram,
  fitsGpu,
  type PrecisionId,
} from '../../../lib/tools/vram';
import { NumberField, SelectField, Stat } from '../ui';

function gib(value: number): string {
  return `${value.toFixed(2)} GiB`;
}

export default function VramEstimator() {
  const [sketchId, setSketchId] = useState('llama-8b');
  const [paramsBillion, setParamsBillion] = useState(8);
  const [layers, setLayers] = useState(32);
  const [kvHeads, setKvHeads] = useState(8);
  const [headDim, setHeadDim] = useState(128);
  const [precision, setPrecision] = useState<PrecisionId>('fp16');
  const [contextLength, setContextLength] = useState(8192);
  const [batchSize, setBatchSize] = useState(1);
  const [overhead, setOverhead] = useState(10);
  const sketch = ARCH_SKETCHES.find((item) => item.id === sketchId) ?? ARCH_SKETCHES[0];

  function applySketch(id: string) {
    setSketchId(id);
    const next = ARCH_SKETCHES.find((item) => item.id === id);
    if (!next || next.id === 'custom') return;
    setParamsBillion(next.paramsBillion);
    setLayers(next.layers);
    setKvHeads(next.kvHeads);
    setHeadDim(next.headDim);
  }

  const estimate = useMemo(
    () =>
      estimateVram({
        paramsBillion,
        precision,
        contextLength,
        batchSize,
        layers,
        kvHeads,
        headDim,
        overheadFraction: overhead / 100,
      }),
    [batchSize, contextLength, headDim, kvHeads, layers, overhead, paramsBillion, precision],
  );

  return (
    <div className="grid gap-4">
      <p className="rounded-lg border border-warn/40 bg-warn-soft px-3 py-2 text-sm">
        Estimate only. Activations, fragmentation, and extra quantization tables are not included.
      </p>
      <SelectField
        label="Architecture sketch"
        value={sketchId}
        onChange={applySketch}
        options={ARCH_SKETCHES.map((item) => ({ value: item.id, label: item.label }))}
      />
      <p className="text-sm text-muted">{sketch?.note}</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="Parameters (billions)" value={paramsBillion} min={0.1} max={1000} step={0.1} onChange={setParamsBillion} />
        <SelectField
          label="Precision"
          value={precision}
          onChange={(value) => setPrecision(value as PrecisionId)}
          options={Object.entries(PRECISIONS).map(([value, item]) => ({ value, label: item.label }))}
        />
        <NumberField label="Layers" value={layers} min={1} max={256} onChange={setLayers} />
        <NumberField label="Key/value heads" value={kvHeads} min={1} max={128} onChange={setKvHeads} />
        <NumberField label="Head dimension" value={headDim} min={1} max={512} onChange={setHeadDim} />
        <NumberField label="Context length" value={contextLength} min={1} max={1_000_000} onChange={setContextLength} />
        <NumberField label="Batch size" value={batchSize} min={1} max={256} onChange={setBatchSize} />
        <NumberField label="Weight overhead (%)" value={overhead} min={0} max={100} onChange={setOverhead} />
      </div>
      <div className="grid gap-3 sm:grid-cols-4">
        <Stat label="Weights" value={gib(estimate.weightsGib)} />
        <Stat label="KV cache" value={gib(estimate.kvGib)} />
        <Stat label="Overhead" value={gib(estimate.overheadGib)} />
        <Stat label="Total" value={gib(estimate.totalGib)} />
      </div>
      <ul className="flex flex-wrap gap-2 text-sm">
        {GPU_SIZES_GIB.map((size) => (
          <li key={size} className={`rounded-full border px-3 py-1 ${fitsGpu(estimate.totalGib, size) ? 'border-ok/50 bg-ok-soft' : 'border-line text-muted'}`}>
            {size} GiB {fitsGpu(estimate.totalGib, size) ? 'fits' : 'over'}
          </li>
        ))}
      </ul>
    </div>
  );
}
