export type UrlMode = 'component' | 'uri';

export interface UrlResult {
  ok: boolean;
  output: string;
  error?: string;
}

export function encodeUrl(input: string, mode: UrlMode): UrlResult {
  try {
    const output = mode === 'component' ? encodeURIComponent(input) : encodeURI(input);
    return { ok: true, output };
  } catch (error) {
    return { ok: false, output: '', error: error instanceof Error ? error.message : 'Could not encode that text.' };
  }
}

export function decodeUrl(input: string, mode: UrlMode, plusAsSpace: boolean): UrlResult {
  try {
    const source = plusAsSpace ? input.replace(/\+/g, ' ') : input;
    const output = mode === 'component' ? decodeURIComponent(source) : decodeURI(source);
    return { ok: true, output };
  } catch {
    return { ok: false, output: '', error: 'That string is not valid percent-encoding.' };
  }
}
