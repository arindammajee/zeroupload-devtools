export interface JsonSuccess {
  ok: true;
  output: string;
}

export interface JsonFailure {
  ok: false;
  error: string;
  line?: number;
  column?: number;
}

export type JsonResult = JsonSuccess | JsonFailure;

export function indexToLineColumn(text: string, index: number): { line: number; column: number } {
  let line = 1;
  let column = 1;
  const end = Math.max(0, Math.min(index, text.length));
  for (let i = 0; i < end; i++) {
    if (text[i] === '\n') {
      line += 1;
      column = 1;
    } else {
      column += 1;
    }
  }
  return { line, column };
}

export function sortJsonKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map((item) => sortJsonKeys(item));
  if (value && typeof value === 'object') {
    const entries = Object.keys(value as Record<string, unknown>)
      .sort((a, b) => a.localeCompare(b))
      .map((key) => [key, sortJsonKeys((value as Record<string, unknown>)[key])]);
    return Object.fromEntries(entries);
  }
  return value;
}

export type JsonParseResult = { ok: true; value: unknown } | JsonFailure;

export function parseJson(input: string): JsonParseResult {
  const source = input.replace(/^\uFEFF/, '');
  if (source.trim() === '') {
    return { ok: false, error: 'Paste some JSON to inspect.' };
  }
  try {
    return { ok: true, value: JSON.parse(source) };
  } catch (error) {
    const located = locateJsonError(source);
    if (located) return { ok: false, error: located.message, line: located.line, column: located.column };
    const message = error instanceof Error ? error.message : 'Invalid JSON';
    return { ok: false, error: message };
  }
}

export function formatJson(
  input: string,
  options: { mode: 'pretty' | 'mini'; indent?: 2 | 4; sortKeys?: boolean },
): JsonResult {
  const source = input.replace(/^\uFEFF/, '');
  if (source.trim() === '') {
    return { ok: false, error: 'Paste some JSON to format.' };
  }
  try {
    let value: unknown = JSON.parse(source);
    if (options.sortKeys) value = sortJsonKeys(value);
    const output =
      options.mode === 'mini' ? JSON.stringify(value) : JSON.stringify(value, null, options.indent ?? 2);
    return { ok: true, output };
  } catch (error) {
    const located = locateJsonError(source);
    if (located) return { ok: false, error: located.message, line: located.line, column: located.column };
    const message = error instanceof Error ? error.message : 'Invalid JSON';
    return { ok: false, error: message };
  }
}

/** Walk the document so a syntax error can name a line and column. Engines differ on whether JSON.parse includes an offset. */
function locateJsonError(text: string): { message: string; line: number; column: number } | null {
  let index = 0;
  const fail = (message: string): { message: string; line: number; column: number } => {
    const position = indexToLineColumn(text, index);
    return { message, ...position };
  };
  const skip = () => {
    while (index < text.length && /\s/.test(text[index] ?? '')) index += 1;
  };
  const parseValue = (): { message: string; line: number; column: number } | null => {
    skip();
    const char = text[index];
    if (char === '{') return parseObject();
    if (char === '[') return parseArray();
    if (char === '"') return parseString();
    if (char === 't') return consume('true');
    if (char === 'f') return consume('false');
    if (char === 'n') return consume('null');
    if (char === '-' || (char !== undefined && char >= '0' && char <= '9')) return parseNumber();
    return fail(char === undefined ? 'Unexpected end of JSON' : `Unexpected “${char}”`);
  };
  const consume = (word: string): { message: string; line: number; column: number } | null => {
    if (text.startsWith(word, index)) {
      index += word.length;
      return null;
    }
    return fail(`Expected ${word}`);
  };
  const parseString = (): { message: string; line: number; column: number } | null => {
    if (text[index] !== '"') return fail('Expected a string');
    index += 1;
    while (index < text.length) {
      const char = text[index];
      if (char === '"') {
        index += 1;
        return null;
      }
      if (char === '\\') {
        index += 1;
        if (index >= text.length) return fail('Unfinished escape in a string');
        if (text[index] === 'u') {
          index += 1;
          for (let i = 0; i < 4; i++) {
            if (!/[0-9a-fA-F]/.test(text[index] ?? '')) return fail('Bad Unicode escape');
            index += 1;
          }
          continue;
        }
        index += 1;
        continue;
      }
      if (char === '\n') return fail('Unterminated string');
      index += 1;
    }
    return fail('Unterminated string');
  };
  const parseNumber = (): { message: string; line: number; column: number } | null => {
    if (text[index] === '-') index += 1;
    if (text[index] === '0') index += 1;
    else if ((text[index] ?? '') >= '1' && (text[index] ?? '') <= '9') {
      while ((text[index] ?? '') >= '0' && (text[index] ?? '') <= '9') index += 1;
    } else return fail('Expected a number');
    if (text[index] === '.') {
      index += 1;
      if (!((text[index] ?? '') >= '0' && (text[index] ?? '') <= '9')) return fail('Expected digits after the decimal point');
      while ((text[index] ?? '') >= '0' && (text[index] ?? '') <= '9') index += 1;
    }
    if (text[index] === 'e' || text[index] === 'E') {
      index += 1;
      if (text[index] === '+' || text[index] === '-') index += 1;
      if (!((text[index] ?? '') >= '0' && (text[index] ?? '') <= '9')) return fail('Expected an exponent');
      while ((text[index] ?? '') >= '0' && (text[index] ?? '') <= '9') index += 1;
    }
    return null;
  };
  const parseObject = (): { message: string; line: number; column: number } | null => {
    index += 1;
    skip();
    if (text[index] === '}') {
      index += 1;
      return null;
    }
    while (index < text.length) {
      skip();
      if (text[index] !== '"') return fail('Expected a property name');
      const key = parseString();
      if (key) return key;
      skip();
      if (text[index] !== ':') return fail('Expected a colon');
      index += 1;
      const value = parseValue();
      if (value) return value;
      skip();
      if (text[index] === ',') {
        index += 1;
        continue;
      }
      if (text[index] === '}') {
        index += 1;
        return null;
      }
      return fail('Expected a comma or a closing brace');
    }
    return fail('Unterminated object');
  };
  const parseArray = (): { message: string; line: number; column: number } | null => {
    index += 1;
    skip();
    if (text[index] === ']') {
      index += 1;
      return null;
    }
    while (index < text.length) {
      const value = parseValue();
      if (value) return value;
      skip();
      if (text[index] === ',') {
        index += 1;
        continue;
      }
      if (text[index] === ']') {
        index += 1;
        return null;
      }
      return fail('Expected a comma or a closing bracket');
    }
    return fail('Unterminated array');
  };
  const error = parseValue();
  if (error) return error;
  skip();
  if (index < text.length) return fail('Unexpected trailing content');
  return null;
}
