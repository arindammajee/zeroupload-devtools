import { useMemo, useState } from 'react';
import { diffLines, diffStats, diffWords, type Span } from '../../../lib/tools/diff';
import { Checkbox, Segmented, TextAreaField } from '../ui';

const RENDER_CAP = 800;

export default function DiffChecker() {
  const [before, setBefore] = useState('alpha\nbravo\ncharlie\n');
  const [after, setAfter] = useState('alpha\nbravo river\ncharlie\ndelta\n');
  const [mode, setMode] = useState<'line' | 'word'>('line');
  const [trim, setTrim] = useState(false);
  const rows = useMemo(() => (mode === 'line' ? diffLines(before, after, trim) : []), [after, before, mode, trim]);
  const words = useMemo(() => (mode === 'word' ? diffWords(before, after) : []), [after, before, mode]);
  const stats = diffStats(rows);

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <Segmented
          label="Diff grain"
          value={mode}
          onChange={setMode}
          options={[
            { value: 'line', label: 'Lines' },
            { value: 'word', label: 'Words' },
          ]}
        />
        {mode === 'line' ? <Checkbox label="Trim line ends" checked={trim} onChange={setTrim} /> : null}
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <TextAreaField label="Before" value={before} onChange={setBefore} rows={8} />
        <TextAreaField label="After" value={after} onChange={setAfter} rows={8} />
      </div>
      {mode === 'line' ? (
        <div className="grid gap-2">
          <p className="text-sm text-muted">
            {stats.removed} removed, {stats.added} added.
          </p>
          <div className="overflow-x-auto rounded-lg border border-line">
            <table className="w-full border-collapse text-sm">
              <caption className="sr-only">Line diff</caption>
              <thead>
                <tr className="bg-raised text-left text-muted">
                  <th className="px-2 py-1 font-semibold">Before</th>
                  <th className="px-2 py-1 font-semibold">After</th>
                </tr>
              </thead>
              <tbody>
                {rows.slice(0, RENDER_CAP).map((row, index) => (
                  <tr key={index} className="border-t border-line align-top">
                    <Cell no={row.beforeNo} text={row.before} spans={row.beforeSpans} kind={row.kind === 'insert' ? 'empty' : row.kind} />
                    <Cell no={row.afterNo} text={row.after} spans={row.afterSpans} kind={row.kind === 'delete' ? 'empty' : row.kind} />
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {rows.length > RENDER_CAP ? <p className="text-sm text-muted">Showing the first {RENDER_CAP} rows of {rows.length}.</p> : null}
        </div>
      ) : (
        <p className="rounded-lg border border-line bg-raised p-3 font-mono text-sm leading-relaxed whitespace-pre-wrap">
          {words.map((span, index) => (
            <SpanView key={index} span={span} />
          ))}
        </p>
      )}
    </div>
  );
}

function Cell({
  no,
  text,
  spans,
  kind,
}: {
  no: number | null;
  text: string | null;
  spans: Span[] | null;
  kind: 'context' | 'delete' | 'insert' | 'replace' | 'empty';
}) {
  const tone = kind === 'delete' ? 'bg-del text-del-ink' : kind === 'insert' || kind === 'replace' ? 'bg-add text-add-ink' : '';
  return (
    <td className={`px-2 py-1 font-mono whitespace-pre-wrap ${tone}`}>
      <span className="mr-2 text-muted">{no ?? ''}</span>
      {spans ? spans.map((span, index) => <SpanView key={index} span={span} />) : text}
    </td>
  );
}

function SpanView({ span }: { span: Span }) {
  if (span.type === 'delete') return <del className="bg-del text-del-ink no-underline">{span.text}</del>;
  if (span.type === 'insert') return <ins className="bg-add text-add-ink no-underline">{span.text}</ins>;
  return <span>{span.text}</span>;
}
