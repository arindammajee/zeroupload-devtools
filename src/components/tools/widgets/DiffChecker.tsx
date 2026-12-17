import { useMemo, useState } from 'react';
import {
  diffJson,
  diffLines,
  diffStats,
  diffWords,
  looksLikeSingleLineJson,
  type LineRow,
  type Span,
} from '../../../lib/tools/diff';
import { Alert, Checkbox, Segmented, TextAreaField, buttonGhost } from '../ui';

const RENDER_CAP = 800;

const DEFAULT_TEXT_BEFORE = 'alpha\nbravo\ncharlie\n';
const DEFAULT_TEXT_AFTER = 'alpha\nbravo river\ncharlie\ndelta\n';

const DEFAULT_JSON_BEFORE = '{"service":"zeroupload","version":1,"features":["diff","json"],"limits":{"maxMb":16}}';
const DEFAULT_JSON_AFTER = '{"limits":{"maxMb":32},"service":"zeroupload","version":2,"features":["diff","json","json-diff"]}';

export default function DiffChecker() {
  const [before, setBefore] = useState(DEFAULT_TEXT_BEFORE);
  const [after, setAfter] = useState(DEFAULT_TEXT_AFTER);
  const [mode, setMode] = useState<'line' | 'word' | 'json'>('line');
  const [trim, setTrim] = useState(false);
  const [sortKeys, setSortKeys] = useState(true);
  const [changesOnly, setChangesOnly] = useState(false);

  function handleModeChange(next: 'line' | 'word' | 'json') {
    if (next === 'json' && before === DEFAULT_TEXT_BEFORE && after === DEFAULT_TEXT_AFTER) {
      setBefore(DEFAULT_JSON_BEFORE);
      setAfter(DEFAULT_JSON_AFTER);
    } else if (next !== 'json' && before === DEFAULT_JSON_BEFORE && after === DEFAULT_JSON_AFTER) {
      setBefore(DEFAULT_TEXT_BEFORE);
      setAfter(DEFAULT_TEXT_AFTER);
    }
    setMode(next);
  }

  const lineRows = useMemo(
    () => (mode === 'line' ? diffLines(before, after, trim) : []),
    [after, before, mode, trim],
  );
  const jsonResult = useMemo(
    () => (mode === 'json' ? diffJson(before, after, { sortKeys }) : null),
    [after, before, mode, sortKeys],
  );
  const words = useMemo(
    () => (mode === 'word' ? diffWords(before, after) : []),
    [after, before, mode],
  );

  const singleLineJsonHint = useMemo(
    () => mode === 'line' && looksLikeSingleLineJson(before, after),
    [after, before, mode],
  );

  const activeRows: LineRow[] = mode === 'json' ? (jsonResult?.ok ? jsonResult.rows : []) : lineRows;
  const stats = diffStats(activeRows);
  const visibleRows = changesOnly ? activeRows.filter((row) => row.kind !== 'context') : activeRows;

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <Segmented
          label="Diff grain"
          value={mode}
          onChange={handleModeChange}
          options={[
            { value: 'line', label: 'Lines' },
            { value: 'word', label: 'Words' },
            { value: 'json', label: 'JSON' },
          ]}
        />
        {mode === 'line' ? <Checkbox label="Trim line ends" checked={trim} onChange={setTrim} /> : null}
        {mode === 'json' ? <Checkbox label="Sort object keys" checked={sortKeys} onChange={setSortKeys} /> : null}
        {mode === 'line' || mode === 'json' ? (
          <Checkbox label="Changes only" checked={changesOnly} onChange={setChangesOnly} />
        ) : null}
      </div>

      {singleLineJsonHint ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-warn/40 bg-warn-soft px-3 py-2 text-sm">
          <span>Both inputs are single-line JSON. Switch to JSON mode to pretty-print and compare line by line.</span>
          <button type="button" className={buttonGhost} onClick={() => setMode('json')}>
            Switch to JSON diff
          </button>
        </div>
      ) : null}

      <div className="grid gap-3 md:grid-cols-2">
        <TextAreaField
          label="Before"
          value={before}
          onChange={setBefore}
          rows={8}
          placeholder={mode === 'json' ? '{"key": "value"}' : undefined}
        />
        <TextAreaField
          label="After"
          value={after}
          onChange={setAfter}
          rows={8}
          placeholder={mode === 'json' ? '{"key": "updated"}' : undefined}
        />
      </div>

      {mode === 'json' && jsonResult && !jsonResult.ok ? (
        <Alert>
          Invalid JSON in {jsonResult.side === 'before' ? 'Before' : 'After'}: {jsonResult.error}
          {jsonResult.line && jsonResult.column ? ` (line ${jsonResult.line}, column ${jsonResult.column})` : ''}
        </Alert>
      ) : mode === 'line' || mode === 'json' ? (
        <div className="grid gap-2">
          <p className="text-sm text-muted">
            {stats.removed === 0 && stats.added === 0
              ? mode === 'json'
                ? 'No differences (JSON documents are equivalent).'
                : 'No differences.'
              : `${stats.removed} removed, ${stats.added} added.`}
          </p>
          <div className="overflow-x-auto rounded-lg border border-line">
            <table className="w-full border-collapse text-sm">
              <caption className="sr-only">{mode === 'json' ? 'JSON diff' : 'Line diff'}</caption>
              <thead>
                <tr className="bg-raised text-left text-muted">
                  <th className="w-1/2 px-2 py-1 font-semibold">Before</th>
                  <th className="w-1/2 px-2 py-1 font-semibold">After</th>
                </tr>
              </thead>
              <tbody>
                {visibleRows.slice(0, RENDER_CAP).map((row, index) => (
                  <tr key={index} className="border-t border-line align-top">
                    <Cell
                      side="before"
                      no={row.beforeNo}
                      text={row.before}
                      spans={row.beforeSpans}
                      kind={row.kind === 'insert' ? 'empty' : row.kind}
                    />
                    <Cell
                      side="after"
                      no={row.afterNo}
                      text={row.after}
                      spans={row.afterSpans}
                      kind={row.kind === 'delete' ? 'empty' : row.kind}
                    />
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {visibleRows.length > RENDER_CAP ? (
            <p className="text-sm text-muted">
              Showing the first {RENDER_CAP} rows of {visibleRows.length}.
            </p>
          ) : null}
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
  side,
  no,
  text,
  spans,
  kind,
}: {
  side: 'before' | 'after';
  no: number | null;
  text: string | null;
  spans: Span[] | null;
  kind: 'context' | 'delete' | 'insert' | 'replace' | 'empty';
}) {
  const tone =
    kind === 'delete' || (kind === 'replace' && side === 'before')
      ? 'bg-del text-del-ink'
      : kind === 'insert' || (kind === 'replace' && side === 'after')
        ? 'bg-add text-add-ink'
        : '';
  return (
    <td className={`px-2 py-1 font-mono whitespace-pre-wrap ${tone}`}>
      <span className="mr-2 text-muted select-none">{no ?? ''}</span>
      {spans ? spans.map((span, index) => <SpanView key={index} span={span} />) : text}
    </td>
  );
}

function SpanView({ span }: { span: Span }) {
  if (span.type === 'delete') return <del className="bg-del text-del-ink no-underline">{span.text}</del>;
  if (span.type === 'insert') return <ins className="bg-add text-add-ink no-underline">{span.text}</ins>;
  return <span>{span.text}</span>;
}
