import { useMemo, useState } from 'react';
import { splitIntoChunks, type ChunkUnit, type SplitStrategy } from '../../../lib/tools/chunker';
import { CopyButton, NumberField, Segmented, SelectField, Stat, TextAreaField } from '../ui';

const SAMPLE_DOC = `Retrieval-augmented generation works best when documents are split into coherent chunks that fit comfortably inside the embedding model's context window.

If chunks are too small, retrieval misses surrounding context and answers become fragmented. If chunks are too large, irrelevant passages dilute the embedding vector and consume extra prompt tokens.

Adding a modest overlap between consecutive chunks preserves sentences that bridge two sections. In practice, teams often start around 256 to 512 tokens with 10 to 20 percent overlap, then measure retrieval recall against a small evaluation set.`;

export default function RagChunkSplitter() {
  const [text, setText] = useState(SAMPLE_DOC);
  const [chunkSize, setChunkSize] = useState(40);
  const [overlap, setOverlap] = useState(8);
  const [unit, setUnit] = useState<ChunkUnit>('tokens');
  const [strategy, setStrategy] = useState<SplitStrategy>('recursive');

  const summary = useMemo(
    () => splitIntoChunks(text, { chunkSize, overlap, unit, strategy }),
    [chunkSize, overlap, strategy, text, unit],
  );

  const jsonExport = useMemo(
    () => JSON.stringify(summary.chunks.map((c) => ({ index: c.index, tokens: c.tokens, chars: c.chars, text: c.text })), null, 2),
    [summary.chunks],
  );

  return (
    <div className="grid gap-5">
      <p className="rounded-lg border border-warn/40 bg-warn-soft px-3 py-2 text-sm">
        Token counts use the same browser-local heuristic as Token Counter, not a model-specific tokenizer.
      </p>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Segmented
          label="Size unit"
          value={unit}
          onChange={setUnit}
          options={[
            { value: 'tokens', label: 'Tokens (est.)' },
            { value: 'chars', label: 'Characters' },
          ]}
        />
        <SelectField
          label="Split strategy"
          value={strategy}
          onChange={(v) => setStrategy(v as SplitStrategy)}
          options={[
            { value: 'recursive', label: 'Paragraphs & sentences' },
            { value: 'sentences', label: 'Sentences' },
            { value: 'fixed', label: 'Word boundary' },
          ]}
        />
        <NumberField label={`Target size (${unit})`} value={chunkSize} min={10} max={8192} onChange={setChunkSize} />
        <NumberField label={`Overlap (${unit})`} value={overlap} min={0} max={Math.max(0, chunkSize - 1)} onChange={setOverlap} />
      </div>

      <TextAreaField label="Source text" value={text} onChange={setText} rows={7} />

      <div className="grid gap-3 sm:grid-cols-4">
        <Stat label="Chunks" value={String(summary.totalChunks)} />
        <Stat label="Avg tokens (est.)" value={String(summary.avgTokens)} />
        <Stat label="Min tokens" value={String(summary.minTokens)} />
        <Stat label="Max tokens" value={String(summary.maxTokens)} />
      </div>

      {summary.chunks.length > 0 ? (
        <div className="grid gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-serif text-xl">Preview ({summary.chunks.length} chunks)</h2>
            <CopyButton text={jsonExport} label="Copy JSON array" />
          </div>
          <ol className="grid gap-3">
            {summary.chunks.map((chunk) => (
              <li key={chunk.index} className="grid gap-2 rounded-xl border border-line bg-raised p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
                  <span className="font-mono font-semibold text-accent">Chunk #{chunk.index + 1}</span>
                  <div className="flex items-center gap-3">
                    <span className="font-mono">~{chunk.tokens} tokens · {chunk.chars} chars</span>
                    <CopyButton text={chunk.text} label="Copy" />
                  </div>
                </div>
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink">
                  {chunk.overlapText ? (
                    <>
                      <mark className="rounded bg-accent-soft px-1 text-ink" title="Overlap from previous chunk">
                        {chunk.overlapText}
                      </mark>
                      {chunk.text.slice(chunk.overlapText.length)}
                    </>
                  ) : (
                    chunk.text
                  )}
                </p>
              </li>
            ))}
          </ol>
        </div>
      ) : null}
    </div>
  );
}
