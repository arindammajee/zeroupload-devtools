import { describe, expect, it } from 'vitest';
import { myersDiff, type DiffMove } from './myers';

const oldSide = (moves: DiffMove[]) => moves.filter((move) => move.moveType !== 'add').map((move) => move.line);
const newSide = (moves: DiffMove[]) => moves.filter((move) => move.moveType !== 'delete').map((move) => move.line);

function lcsLength(a: string[], b: string[]): number {
  let previous = new Uint16Array(b.length + 1);
  let current = new Uint16Array(b.length + 1);
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      current[j] = a[i - 1] === b[j - 1] ? (previous[j - 1] ?? 0) + 1 : Math.max(previous[j] ?? 0, current[j - 1] ?? 0);
    }
    [previous, current] = [current, previous];
    current.fill(0);
  }
  return previous[b.length] ?? 0;
}

describe('myersDiff', () => {
  it('handles empty, identical, and a single replacement', () => {
    expect(myersDiff([], [])).toEqual([]);
    expect(myersDiff([], ['a'])).toEqual([{ line: 'a', moveType: 'add' }]);
    expect(myersDiff(['a', 'b', 'c'], ['a', 'x', 'c'])).toEqual([
      { line: 'a', moveType: 'unchanged' },
      { line: 'b', moveType: 'delete' },
      { line: 'x', moveType: 'add' },
      { line: 'c', moveType: 'unchanged' },
    ]);
  });

  it('keeps every line on the input the original port used to drop', () => {
    const a = ['b', 'a', 'b', 'a', 'b'];
    const b = ['b', 'a', 'c', 'b', 'b', 'b', 'a', 'c'];
    const moves = myersDiff(a, b);
    expect(oldSide(moves)).toEqual(a);
    expect(newSide(moves)).toEqual(b);
  });

  it('is a minimal lossless script on small random inputs', () => {
    let state = 7;
    const rand = () => {
      state = (state * 1664525 + 1013904223) >>> 0;
      return state / 0x100000000;
    };
    for (let i = 0; i < 40; i++) {
      const alphabet = ['a', 'b', 'c'];
      const make = () => Array.from({ length: 12 }, () => alphabet[Math.floor(rand() * alphabet.length)] ?? 'a');
      const a = make();
      const b = make();
      const moves = myersDiff(a, b);
      expect(oldSide(moves)).toEqual(a);
      expect(newSide(moves)).toEqual(b);
      const edits = moves.filter((move) => move.moveType !== 'unchanged').length;
      expect(edits).toBe(a.length + b.length - 2 * lcsLength(a, b));
    }
  });
});
