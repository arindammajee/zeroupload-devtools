import { parseJson } from './json';

export type JsonValueType = 'object' | 'array' | 'string' | 'number' | 'boolean' | 'null';

export interface JsonTreeNode {
  path: string;
  key: string | null;
  type: JsonValueType;
  value: unknown;
  preview: string;
  childCount: number;
  children: JsonTreeNode[];
}

export interface JsonTreeStats {
  totalNodes: number;
  maxDepth: number;
  objects: number;
  arrays: number;
  primitives: number;
}

export type JsonTreeResult =
  | { ok: true; root: JsonTreeNode; stats: JsonTreeStats }
  | { ok: false; error: string };

const SAFE_IDENT = /^[A-Za-z_$][A-Za-z0-9_$]*$/;

export function formatJsonPath(parentPath: string, key: string | number): string {
  if (typeof key === 'number') return `${parentPath}[${key}]`;
  if (SAFE_IDENT.test(key)) return `${parentPath}.${key}`;
  return `${parentPath}[${JSON.stringify(key)}]`;
}

function valueType(value: unknown): JsonValueType {
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  const t = typeof value;
  if (t === 'object') return 'object';
  if (t === 'string') return 'string';
  if (t === 'number') return 'number';
  return 'boolean';
}

function previewValue(value: unknown, type: JsonValueType): string {
  if (type === 'null') return 'null';
  if (type === 'boolean' || type === 'number') return String(value);
  if (type === 'string') {
    const str = value as string;
    return str.length > 80 ? JSON.stringify(`${str.slice(0, 77)}…`) : JSON.stringify(str);
  }
  if (type === 'array') {
    const len = (value as unknown[]).length;
    return `[${len} ${len === 1 ? 'item' : 'items'}]`;
  }
  const keys = Object.keys(value as Record<string, unknown>);
  return `{${keys.length} ${keys.length === 1 ? 'key' : 'keys'}}`;
}

function buildNode(
  value: unknown,
  path: string,
  key: string | null,
  depth: number,
  stats: JsonTreeStats,
): JsonTreeNode {
  const type = valueType(value);
  stats.totalNodes += 1;
  if (depth > stats.maxDepth) stats.maxDepth = depth;

  const children: JsonTreeNode[] = [];
  if (type === 'object') {
    stats.objects += 1;
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      children.push(buildNode(v, formatJsonPath(path, k), k, depth + 1, stats));
    }
  } else if (type === 'array') {
    stats.arrays += 1;
    (value as unknown[]).forEach((item, index) => {
      children.push(buildNode(item, formatJsonPath(path, index), String(index), depth + 1, stats));
    });
  } else {
    stats.primitives += 1;
  }

  return {
    path,
    key,
    type,
    value,
    preview: previewValue(value, type),
    childCount: children.length,
    children,
  };
}

export function buildJsonTree(raw: string): JsonTreeResult {
  const parsed = parseJson(raw);
  if (!parsed.ok) {
    const loc = parsed.line && parsed.column ? ` (line ${parsed.line}, column ${parsed.column})` : '';
    return { ok: false, error: `${parsed.error}${loc}` };
  }
  const stats: JsonTreeStats = {
    totalNodes: 0,
    maxDepth: 0,
    objects: 0,
    arrays: 0,
    primitives: 0,
  };
  const root = buildNode(parsed.value, '$', null, 0, stats);
  return { ok: true, root, stats };
}

export function nodeMatchesQuery(node: JsonTreeNode, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  if (node.path.toLowerCase().includes(q)) return true;
  if (node.key !== null && node.key.toLowerCase().includes(q)) return true;
  if (node.type !== 'object' && node.type !== 'array') {
    if (String(node.value).toLowerCase().includes(q)) return true;
  }
  return node.children.some((child) => nodeMatchesQuery(child, q));
}
