export interface QueryParam {
  key: string;
  value: string;
}

export interface ParsedUrl {
  protocol: string;
  username: string;
  password: string;
  hostname: string;
  port: string;
  pathname: string;
  hash: string;
  params: QueryParam[];
  origin: string;
  href: string;
}

export type UrlParseResult = { ok: true; parsed: ParsedUrl } | { ok: false; error: string };

export function parseUrl(input: string): UrlParseResult {
  const trimmed = input.trim();
  if (!trimmed) return { ok: false, error: 'Paste a URL including its scheme, such as https://example.com.' };
  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return { ok: false, error: 'Not a valid URL. Include a scheme such as https:// or http://.' };
  }

  const params: QueryParam[] = [];
  url.searchParams.forEach((value, key) => {
    params.push({ key, value });
  });

  return {
    ok: true,
    parsed: {
      protocol: url.protocol,
      username: decodeURIComponent(url.username),
      password: decodeURIComponent(url.password),
      hostname: url.hostname,
      port: url.port,
      pathname: url.pathname,
      hash: url.hash,
      params,
      origin: url.origin,
      href: url.href,
    },
  };
}

export function buildUrl(parts: Omit<ParsedUrl, 'origin' | 'href'>): { ok: true; href: string } | { ok: false; error: string } {
  const protocol = parts.protocol.trim() || 'https:';
  const normalizedProtocol = protocol.endsWith(':') ? protocol : `${protocol}:`;
  const hostname = parts.hostname.trim();
  if (!hostname) return { ok: false, error: 'Hostname cannot be empty.' };

  let url: URL;
  try {
    url = new URL(`${normalizedProtocol}//${hostname}`);
  } catch {
    return { ok: false, error: 'Invalid protocol or hostname.' };
  }

  url.username = parts.username;
  url.password = parts.password;
  url.port = parts.port.trim();
  url.pathname = parts.pathname.startsWith('/') ? parts.pathname : `/${parts.pathname}`;

  const hash = parts.hash.trim();
  url.hash = hash ? (hash.startsWith('#') ? hash : `#${hash}`) : '';

  const search = new URLSearchParams();
  for (const param of parts.params) {
    if (param.key === '' && param.value === '') continue;
    search.append(param.key, param.value);
  }
  const query = search.toString();
  url.search = query ? `?${query}` : '';

  return { ok: true, href: url.href };
}
