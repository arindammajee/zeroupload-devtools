export interface RegexMatch {
  index: number;
  match: string;
  groups: string[];
  named: Record<string, string>;
}

export interface RegexSuccess {
  ok: true;
  matches: RegexMatch[];
  truncated: boolean;
  warning?: string;
}

export interface RegexFailure {
  ok: false;
  error: string;
}

const MAX_MATCHES = 1000;

export function nestedQuantifierRisk(pattern: string): boolean {
  return /(\([^)]*[+*][^)]*\))[+*{]/.test(pattern);
}

export function testRegex(pattern: string, flags: string, text: string): RegexSuccess | RegexFailure {
  if (!pattern) return { ok: false, error: 'Enter a pattern.' };
  const uniqueFlags = [...new Set(flags.replace(/[^gimsuy]/g, ''))].join('');
  let expression: RegExp;
  try {
    expression = new RegExp(pattern, uniqueFlags);
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'Invalid regular expression.' };
  }
  const warning = nestedQuantifierRisk(pattern)
    ? 'This pattern has a group and a quantifier that can be very slow on long text.'
    : undefined;
  const matches: RegexMatch[] = [];
  const global = expression.global;
  if (!global) {
    const found = expression.exec(text);
    if (found) matches.push(toMatch(found));
    return { ok: true, matches, truncated: false, warning };
  }
  let found: RegExpExecArray | null;
  let guard = 0;
  while ((found = expression.exec(text)) && guard < MAX_MATCHES) {
    matches.push(toMatch(found));
    guard += 1;
    if (found[0] === '') expression.lastIndex += 1;
  }
  return { ok: true, matches, truncated: guard >= MAX_MATCHES, warning };
}

function toMatch(found: RegExpExecArray): RegexMatch {
  const named: Record<string, string> = {};
  if (found.groups) {
    for (const [key, value] of Object.entries(found.groups)) {
      if (value !== undefined) named[key] = value;
    }
  }
  return {
    index: found.index,
    match: found[0],
    groups: found.slice(1).map((group) => group ?? ''),
    named,
  };
}
