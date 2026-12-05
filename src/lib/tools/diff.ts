import { myersDiff, type DiffMove } from '../diff/myers';

export interface Span {
  text: string;
  type: 'equal' | 'delete' | 'insert';
}

export interface LineRow {
  kind: 'context' | 'delete' | 'insert' | 'replace';
  before: string | null;
  after: string | null;
  beforeNo: number | null;
  afterNo: number | null;
  beforeSpans: Span[] | null;
  afterSpans: Span[] | null;
}

export function splitLines(text: string): string[] {
  if (text === '') return [];
  const lines = text.split(/\r?\n/);
  if (lines[lines.length - 1] === '') lines.pop();
  return lines;
}

function tokenize(text: string): string[] {
  return text.match(/\s+|[\p{L}\p{N}_]+|[^\s\p{L}\p{N}_]/gu) ?? [];
}

function spansFromMoves(moves: DiffMove[]): { before: Span[]; after: Span[] } {
  const before: Span[] = [];
  const after: Span[] = [];
  const push = (list: Span[], text: string, type: Span['type']) => {
    const last = list[list.length - 1];
    if (last && last.type === type) last.text += text;
    else list.push({ text, type });
  };
  for (const move of moves) {
    if (move.moveType === 'unchanged') {
      push(before, move.line, 'equal');
      push(after, move.line, 'equal');
    } else if (move.moveType === 'delete') {
      push(before, move.line, 'delete');
    } else {
      push(after, move.line, 'insert');
    }
  }
  return { before, after };
}

function wordSpans(before: string, after: string): { before: Span[]; after: Span[] } | null {
  if (before.length > 4000 || after.length > 4000) return null;
  return spansFromMoves(myersDiff(tokenize(before), tokenize(after)));
}

export function diffLines(before: string, after: string, trimLineEnds = false): LineRow[] {
  const left = splitLines(before).map((line) => (trimLineEnds ? line.trimEnd() : line));
  const right = splitLines(after).map((line) => (trimLineEnds ? line.trimEnd() : line));
  const moves = myersDiff(left, right);
  const rows: LineRow[] = [];
  let leftNo = 0;
  let rightNo = 0;
  for (let i = 0; i < moves.length; ) {
    const move = moves[i];
    if (!move) break;
    if (move.moveType === 'unchanged') {
      leftNo += 1;
      rightNo += 1;
      rows.push({
        kind: 'context',
        before: move.line,
        after: move.line,
        beforeNo: leftNo,
        afterNo: rightNo,
        beforeSpans: null,
        afterSpans: null,
      });
      i += 1;
      continue;
    }
    const deletes: string[] = [];
    const inserts: string[] = [];
    while (i < moves.length && moves[i]?.moveType === 'delete') {
      deletes.push(moves[i]!.line);
      i += 1;
    }
    while (i < moves.length && moves[i]?.moveType === 'add') {
      inserts.push(moves[i]!.line);
      i += 1;
    }
    const pairs = Math.min(deletes.length, inserts.length);
    for (let p = 0; p < pairs; p++) {
      leftNo += 1;
      rightNo += 1;
      const spans = wordSpans(deletes[p] ?? '', inserts[p] ?? '');
      rows.push({
        kind: 'replace',
        before: deletes[p] ?? '',
        after: inserts[p] ?? '',
        beforeNo: leftNo,
        afterNo: rightNo,
        beforeSpans: spans?.before ?? null,
        afterSpans: spans?.after ?? null,
      });
    }
    for (const line of deletes.slice(pairs)) {
      leftNo += 1;
      rows.push({
        kind: 'delete',
        before: line,
        after: null,
        beforeNo: leftNo,
        afterNo: null,
        beforeSpans: null,
        afterSpans: null,
      });
    }
    for (const line of inserts.slice(pairs)) {
      rightNo += 1;
      rows.push({
        kind: 'insert',
        before: null,
        after: line,
        beforeNo: null,
        afterNo: rightNo,
        beforeSpans: null,
        afterSpans: null,
      });
    }
  }
  return rows;
}

export function diffWords(before: string, after: string): Span[] {
  const moves = myersDiff(tokenize(before), tokenize(after));
  const merged: Span[] = [];
  for (const move of moves) {
    const type: Span['type'] =
      move.moveType === 'unchanged' ? 'equal' : move.moveType === 'delete' ? 'delete' : 'insert';
    const last = merged[merged.length - 1];
    if (last && last.type === type) last.text += move.line;
    else merged.push({ text: move.line, type });
  }
  return merged;
}

export function diffStats(rows: LineRow[]): { added: number; removed: number } {
  let added = 0;
  let removed = 0;
  for (const row of rows) {
    if (row.kind === 'insert' || row.kind === 'replace') added += 1;
    if (row.kind === 'delete' || row.kind === 'replace') removed += 1;
  }
  return { added, removed };
}
