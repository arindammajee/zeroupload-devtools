import { useMemo, useState } from 'react';
import { buildJsonTree, nodeMatchesQuery, type JsonTreeNode } from '../../../lib/tools/jsonTree';
import { Alert, CopyButton, FileField, Stat, TextAreaField, buttonGhost, inputClass } from '../ui';

const SAMPLE_JSON = `{
  "service": "zeroupload",
  "localOnly": true,
  "version": 2,
  "audiences": [
    { "id": "dev", "tools": 17 },
    { "id": "data", "tools": 5 },
    { "id": "ai", "tools": 4 }
  ],
  "limits": {
    "maxFileMb": 32,
    "telemetry": null
  }
}`;

function collectAllPaths(node: JsonTreeNode, out: Set<string>) {
  if (node.children.length > 0) {
    out.add(node.path);
    for (const child of node.children) collectAllPaths(child, out);
  }
}

export default function JsonTree() {
  const [raw, setRaw] = useState(SAMPLE_JSON);
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(['$', '$.audiences', '$.limits']));
  const [selectedPath, setSelectedPath] = useState<string>('$');
  const [fileError, setFileError] = useState<string | null>(null);

  const result = useMemo(() => buildJsonTree(raw), [raw]);

  function togglePath(path: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });
  }

  function expandAll() {
    if (!result.ok) return;
    const all = new Set<string>();
    collectAllPaths(result.root, all);
    setExpanded(all);
  }

  function collapseAll() {
    setExpanded(new Set(['$']));
  }

  async function onFile(file: File) {
    if (file.size > 5 * 1024 * 1024) {
      setFileError('Files over 5 MB are refused so the tree stays responsive.');
      return;
    }
    setFileError(null);
    const text = await file.text();
    setRaw(text);
    setExpanded(new Set(['$']));
    setSelectedPath('$');
  }

  return (
    <div className="grid gap-5">
      <div className="grid gap-4 lg:grid-cols-[1fr_1.35fr]">
        <div className="grid content-start gap-3">
          <TextAreaField
            label="JSON document"
            hint="Stays in this tab. Paste JSON or open a local file below."
            value={raw}
            onChange={setRaw}
            rows={14}
          />
          <FileField label="Or open a local .json file (stays in this tab)" accept=".json,application/json" onFile={onFile} />
          {fileError ? <Alert>{fileError}</Alert> : null}
        </div>

        <div className="grid content-start gap-3">
          {!result.ok ? (
            <Alert>{result.error}</Alert>
          ) : (
            <>
              <div className="grid gap-2 sm:grid-cols-3">
                <Stat label="Nodes" value={String(result.stats.totalNodes)} />
                <Stat label="Max depth" value={String(result.stats.maxDepth)} />
                <Stat label="Primitives" value={String(result.stats.primitives)} />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  aria-label="Filter keys, values, or paths"
                  className={`${inputClass} min-w-44 flex-1 text-sm`}
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Filter keys, values, or $.path…"
                />
                <button type="button" className={buttonGhost} onClick={expandAll}>
                  Expand all
                </button>
                <button type="button" className={buttonGhost} onClick={collapseAll}>
                  Collapse
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-raised px-3 py-2 text-xs">
                <span className="truncate font-mono text-ink" title={selectedPath}>
                  Path: {selectedPath}
                </span>
                <CopyButton text={selectedPath} label="Copy path" />
              </div>

              <div className="max-h-[30rem] overflow-auto rounded-xl border border-line bg-raised p-3 font-mono text-sm">
                <TreeBranch
                  node={result.root}
                  depth={0}
                  query={query}
                  expanded={expanded}
                  selectedPath={selectedPath}
                  onToggle={togglePath}
                  onSelect={setSelectedPath}
                />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function TreeBranch({
  node,
  depth,
  query,
  expanded,
  selectedPath,
  onToggle,
  onSelect,
}: {
  node: JsonTreeNode;
  depth: number;
  query: string;
  expanded: Set<string>;
  selectedPath: string;
  onToggle: (path: string) => void;
  onSelect: (path: string) => void;
}) {
  if (query.trim() && !nodeMatchesQuery(node, query)) return null;
  const hasChildren = node.children.length > 0;
  const isOpen = Boolean(query.trim()) || expanded.has(node.path);
  const isSelected = selectedPath === node.path;

  return (
    <div style={{ paddingLeft: depth === 0 ? 0 : '1rem' }}>
      <div
        className={`flex items-center gap-1.5 rounded-md px-1.5 py-1 ${isSelected ? 'bg-accent-soft' : 'hover:bg-bg'}`}
      >
        {hasChildren ? (
          <button
            type="button"
            className="inline-flex size-5 items-center justify-center rounded text-xs text-muted hover:text-ink"
            aria-expanded={isOpen}
            aria-label={`${isOpen ? 'Collapse' : 'Expand'} ${node.path}`}
            onClick={() => onToggle(node.path)}
          >
            {isOpen ? '▾' : '▸'}
          </button>
        ) : (
          <span className="inline-block size-5" aria-hidden="true" />
        )}
        <button
          type="button"
          className="flex min-w-0 flex-1 items-baseline gap-1.5 text-left"
          onClick={() => onSelect(node.path)}
        >
          {node.key !== null ? <span className="font-semibold text-accent">{node.key}:</span> : <span className="font-semibold text-accent">$</span>}
          <span className={node.type === 'string' ? 'text-ink' : node.type === 'null' ? 'text-muted italic' : 'text-ink'}>
            {node.preview}
          </span>
          <span className="ml-auto shrink-0 rounded bg-bg px-1.5 py-0.5 text-[11px] text-muted">{node.type}</span>
        </button>
      </div>
      {hasChildren && isOpen ? (
        <div className="border-l border-line">
          {node.children.map((child) => (
            <TreeBranch
              key={child.path}
              node={child}
              depth={depth + 1}
              query={query}
              expanded={expanded}
              selectedPath={selectedPath}
              onToggle={onToggle}
              onSelect={onSelect}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
