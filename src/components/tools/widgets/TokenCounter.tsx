import { useMemo, useState } from 'react';
import { countText } from '../../../lib/tools/words';
import { estimateTokens, formatUsd, tokenCost } from '../../../lib/tools/tokens';
import { NumberField, Stat, TextAreaField } from '../ui';

export default function TokenCounter() {
  const [input, setInput] = useState('Summarize the launch notes in three short paragraphs.');
  const [inputPrice, setInputPrice] = useState(2.5);
  const [outputPrice, setOutputPrice] = useState(10);
  const tokens = useMemo(() => estimateTokens(input), [input]);
  const counts = useMemo(() => countText(input), [input]);
  return (
    <div className="grid gap-4">
      <TextAreaField
        label="Prompt or completion"
        value={input}
        onChange={setInput}
        hint="The token figure is an approximation, not a model tokenizer."
        rows={10}
      />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Tokens (est.)" value={String(tokens)} />
        <Stat label="Words" value={String(counts.words)} />
        <Stat label="Characters" value={String(counts.characters)} />
        <Stat label="UTF-16 units" value={String(counts.codeUnits)} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="Input price per 1M tokens (USD)" value={inputPrice} min={0} max={1000} step={0.01} onChange={setInputPrice} />
        <NumberField label="Output price per 1M tokens (USD)" value={outputPrice} min={0} max={1000} step={0.01} onChange={setOutputPrice} />
      </div>
      <p className="text-sm text-ink">
        If this text were billed as input: {formatUsd(tokenCost(tokens, inputPrice))}. If it were billed as output:{' '}
        {formatUsd(tokenCost(tokens, outputPrice))}. The prices are yours to edit.
      </p>
    </div>
  );
}
