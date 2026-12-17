export const audiences = [
  {
    id: 'dev',
    name: 'Dev',
    short: 'Software engineering',
    blurb: 'Formatters, encoders, and the small checks that usually mean opening another tab.',
  },
  {
    id: 'data',
    name: 'Data',
    short: 'Analysis',
    blurb: 'Open a local table, convert it, and query it without sending rows anywhere.',
  },
  {
    id: 'ai',
    name: 'AI / ML',
    short: 'Models and prompts',
    blurb: 'Rough numbers for prompts and models, labeled as estimates, before you spend compute.',
  },
] as const;

export type AudienceId = (typeof audiences)[number]['id'];

export const categories = [
  {
    id: 'format',
    audience: 'dev',
    name: 'Format',
    blurb: 'Reshape documents, prose, and colors.',
  },
  {
    id: 'encode',
    audience: 'dev',
    name: 'Encode',
    blurb: 'Encodings, tokens, and digests.',
  },
  {
    id: 'generate',
    audience: 'dev',
    name: 'Generate',
    blurb: 'Identifiers, passwords, and pictures.',
  },
  {
    id: 'text',
    audience: 'dev',
    name: 'Text',
    blurb: 'Compare, match, and count writing.',
  },
  {
    id: 'time',
    audience: 'dev',
    name: 'Time',
    blurb: 'Clocks and timestamps.',
  },
  {
    id: 'tables',
    audience: 'data',
    name: 'Tables',
    blurb: 'Local files, conversions, and queries.',
  },
  {
    id: 'inspect',
    audience: 'data',
    name: 'Inspect',
    blurb: 'Explore trees, distributions, and column statistics.',
  },
  {
    id: 'estimates',
    audience: 'ai',
    name: 'Estimates',
    blurb: 'Tokens, cost, and memory.',
  },
] as const;

export type CategoryId = (typeof categories)[number]['id'];

export interface Faq {
  question: string;
  answer: string;
}

export interface Tool {
  slug: string;
  name: string;
  audience: AudienceId;
  category: CategoryId;
  description: string;
  keywords: string[];
  /** File name of the React component in `src/components/tools/widgets`, without `.tsx`. */
  component: string;
  wide?: boolean;
  howTo: string[];
  faqs: Faq[];
}

export const tools: Tool[] = [
  {
    slug: 'json-formatter',
    name: 'JSON Formatter',
    audience: 'dev',
    category: 'format',
    description:
      'Format, minify, or sort JSON in the browser. Invalid documents report the line and column of the first problem.',
    keywords: ['json', 'beautify', 'minify', 'pretty print', 'validator', 'sort keys'],
    component: 'JsonFormatter',
    wide: true,
    howTo: [
      'Paste a JSON document into the input.',
      'Choose Pretty (2 or 4 spaces) or Minify. Turn on Sort keys to order object keys alphabetically, including nested objects.',
      'Copy the result. If the document is invalid, the message names the line and column.',
    ],
    faqs: [
      {
        question: 'Does the JSON leave this browser?',
        answer:
          'No. Parsing and formatting use the JavaScript engine in this tab. The document is not sent to a server.',
      },
      {
        question: 'What does Sort keys change?',
        answer:
          'Object keys are sorted alphabetically at every level. Arrays keep their existing order, because position is data.',
      },
      {
        question: 'Why a line and column instead of only a message?',
        answer:
          'The parser reports a character offset. This tool turns that offset into a line and column so you can find the break without counting.',
      },
    ],
  },
  {
    slug: 'case-converter',
    name: 'Case Converter',
    audience: 'dev',
    category: 'format',
    description:
      'Rewrite text as upper, lower, title, sentence, camel, pascal, snake, kebab, or constant case.',
    keywords: ['camel case', 'snake case', 'kebab', 'title case', 'capitalize'],
    component: 'CaseConverter',
    howTo: [
      'Paste the text you want to rewrite.',
      'Pick a case. Words are split on spaces, underscores, hyphens, and camelCase boundaries.',
      'Copy the rewritten text.',
    ],
    faqs: [
      {
        question: 'How are words detected?',
        answer:
          'Separators such as spaces, underscores, and hyphens are boundaries. A lowercase letter followed by an uppercase letter is also a boundary, so parseURL becomes parse and URL.',
      },
      {
        question: 'Does title case skip short words?',
        answer:
          'No. Every word is capitalized, including “a” and “of”, so the result is predictable.',
      },
      {
        question: 'Will this translate the text?',
        answer: 'No. It only changes casing and separators. Letters outside those rules stay in the words they belong to.',
      },
    ],
  },
  {
    slug: 'color-converter',
    name: 'Color Converter',
    audience: 'dev',
    category: 'format',
    description:
      'Convert HEX, RGB, and HSL, preview the swatch, and measure the WCAG contrast ratio of two colors.',
    keywords: ['hex', 'rgb', 'hsl', 'contrast', 'wcag', 'accessibility'],
    component: 'ColorConverter',
    howTo: [
      'Type a color as HEX (#1a2b3c), rgb(), or hsl().',
      'Read the other forms and check the swatch.',
      'Enter a second color to see the contrast ratio and whether it meets WCAG AA and AAA for normal and large text.',
    ],
    faqs: [
      {
        question: 'Which contrast formula is this?',
        answer:
          'WCAG 2 relative luminance. The ratio is (lighter + 0.05) / (darker + 0.05). 21 is black on white. AA for normal text is 4.5, and AAA is 7.',
      },
      {
        question: 'What happens to alpha?',
        answer:
          'Alpha is kept in the converted forms, but the contrast ratio uses the opaque color. A translucent color needs a background before the ratio is meaningful.',
      },
      {
        question: 'Are the channels rounded?',
        answer:
          'RGB channels are rounded to integers from 0 to 255. Hue is rounded to a degree, and saturation and lightness to one decimal place.',
      },
    ],
  },
  {
    slug: 'base64',
    name: 'Base64',
    audience: 'dev',
    category: 'encode',
    description:
      'Encode or decode Base64, including Unicode text and local files, with a URL-safe alphabet when you need one.',
    keywords: ['base64', 'decode', 'encode', 'url-safe', 'file'],
    component: 'Base64Tool',
    wide: true,
    howTo: [
      'Paste text, or open a local file. The file is read in this tab and is not uploaded.',
      'Choose Encode or Decode, and turn on URL-safe if you want “-” and “_” instead of “+” and “/”.',
      'Copy the result, or download the decoded bytes when you started from a file.',
    ],
    faqs: [
      {
        question: 'Does this handle Unicode?',
        answer:
          'Yes. Text is encoded as UTF-8 before it becomes Base64, and decoded back to a string the same way. A file is treated as raw bytes.',
      },
      {
        question: 'What is the URL-safe alphabet?',
        answer:
          '“+” and “/” become “-” and “_”, and padding “=” is removed. Decoding accepts both alphabets and restores padding if it is missing.',
      },
      {
        question: 'Is there a size limit?',
        answer:
          'Files over 32 MB are refused so the tab stays responsive. Nothing is uploaded either way.',
      },
    ],
  },
  {
    slug: 'url-encode',
    name: 'URL Encode',
    audience: 'dev',
    category: 'encode',
    description:
      'Percent-encode or decode a URL component or a full URI. Decoding can treat plus signs as spaces.',
    keywords: ['url encode', 'url decode', 'percent encoding', 'query string', 'encodeURIComponent'],
    component: 'UrlTool',
    howTo: [
      'Paste the text or URL.',
      'Choose Component for one value (encodeURIComponent) or Full URI to preserve characters such as “:”, “/”, and “?”.',
      'When decoding, leave “Treat + as space” on for query strings.',
    ],
    faqs: [
      {
        question: 'When should I use Component instead of Full URI?',
        answer:
          'Use Component for a single query value or path segment. It encodes “/”, “?”, and “&”. Use Full URI when the string is already a whole URL and those characters should stay.',
      },
      {
        question: 'Why does a plus sign become a space?',
        answer:
          'In application/x-www-form-urlencoded query strings, “+” means space. The checkbox applies that rule while decoding. Turn it off for a literal plus.',
      },
      {
        question: 'What if the string is not valid percent-encoding?',
        answer: 'Decoding stops and shows the error. A stray “%” that is not followed by two hex digits is the usual cause.',
      },
    ],
  },
  {
    slug: 'jwt-decoder',
    name: 'JWT Decoder',
    audience: 'dev',
    category: 'encode',
    description:
      'Decode a JSON Web Token header and payload and check the expiry. The signature is not verified.',
    keywords: ['jwt', 'json web token', 'decode', 'expiry', 'payload'],
    component: 'JwtDecoder',
    howTo: [
      'Paste the whole token, including both dots.',
      'Read the header and payload. Registered times such as exp, iat, and nbf are shown as UTC dates when they are numbers.',
      'Check the expiry line. “Expired”, “Not yet valid”, and “No exp claim” are all reported separately.',
    ],
    faqs: [
      {
        question: 'Does this verify the signature?',
        answer:
          'No. Decoding only reads the header and payload. Anyone can forge those parts. Do not treat the result as authenticated.',
      },
      {
        question: 'How is expiry decided?',
        answer:
          'The exp claim is seconds since the Unix epoch, compared with this device’s clock. nbf, if present, is checked first. A token with no exp claim is marked as having no expiry.',
      },
      {
        question: 'Where is the token processed?',
        answer: 'In this tab. The token is not sent to a server. Still, avoid pasting production secrets into a shared screen.',
      },
    ],
  },
  {
    slug: 'hash-generator',
    name: 'Hash Generator',
    audience: 'dev',
    category: 'encode',
    description:
      'Compute MD5, SHA-1, SHA-256, and SHA-512 for text or a local file. Digests are calculated on this device.',
    keywords: ['md5', 'sha1', 'sha256', 'sha512', 'checksum', 'digest'],
    component: 'HashGenerator',
    howTo: [
      'Paste text or open a local file under 32 MB.',
      'Read the four hexadecimal digests. Text is hashed as UTF-8. A file is hashed as raw bytes.',
      'Copy the digest you need.',
    ],
    faqs: [
      {
        question: 'Are MD5 and SHA-1 safe for passwords?',
        answer:
          'No. They are fine for checksums and legacy interop. Do not use them to store passwords or to decide that data is authentic.',
      },
      {
        question: 'Which SHA algorithms use Web Crypto?',
        answer:
          'SHA-1, SHA-256, and SHA-512 use crypto.subtle. MD5 is not in Web Crypto, so this page uses a local implementation checked against known test vectors.',
      },
      {
        question: 'Is the file uploaded to be hashed?',
        answer: 'No. The browser reads the bytes and hashes them here. Files larger than 32 MB are refused.',
      },
    ],
  },
  {
    slug: 'uuid-generator',
    name: 'UUID Generator',
    audience: 'dev',
    category: 'generate',
    description:
      'Generate UUID version 4 and version 7 identifiers in bulk from the Web Crypto random source.',
    keywords: ['uuid', 'guid', 'v4', 'v7', 'rfc 9562'],
    component: 'UuidGenerator',
    howTo: [
      'Choose version 4 (random) or version 7 (time-ordered).',
      'Set how many you want, up to 100, and generate.',
      'Copy one identifier or the whole list.',
    ],
    faqs: [
      {
        question: 'What is the difference between v4 and v7?',
        answer:
          'Version 4 is random. Version 7 starts with a 48-bit Unix timestamp in milliseconds, then random bits, so newer ids sort after older ones. Both set the RFC variant bits.',
      },
      {
        question: 'Are these secret tokens?',
        answer:
          'They are identifiers, not passwords. A v7 id also reveals the time it was created, to the millisecond.',
      },
      {
        question: 'Where does the randomness come from?',
        answer: 'crypto.getRandomValues, or crypto.randomUUID for version 4. Nothing is requested from a server.',
      },
    ],
  },
  {
    slug: 'password-generator',
    name: 'Password Generator',
    audience: 'dev',
    category: 'generate',
    description:
      'Generate a password with the Web Crypto API, pick the character sets, and read the entropy.',
    keywords: ['password', 'passphrase', 'web crypto', 'entropy', 'generator'],
    component: 'PasswordGenerator',
    howTo: [
      'Set a length and choose lowercase, uppercase, digits, and symbols.',
      'Turn on “Avoid ambiguous characters” to drop 0, O, l, 1, and similar glyphs.',
      'Copy the password. The entropy line is log2 of the alphabet size, times the length.',
    ],
    faqs: [
      {
        question: 'Is the password stored or sent anywhere?',
        answer: 'No. It is created in this tab and disappears when you leave or generate another one.',
      },
      {
        question: 'What does the entropy number mean?',
        answer:
          'It is the ideal strength if every character were drawn independently from the combined alphabet. Requiring one character from each set makes the real space slightly smaller.',
      },
      {
        question: 'Why might a character set be missing a glyph?',
        answer:
          'Ambiguous mode removes characters that are easy to misread, such as 0 and O. If a set would become empty, that set is left unchanged.',
      },
    ],
  },
  {
    slug: 'qr-code',
    name: 'QR Code',
    audience: 'dev',
    category: 'generate',
    description:
      'Build a QR code from text, a URL, or Wi-Fi details, then download a PNG or SVG. Rendering stays in the tab.',
    keywords: ['qr', 'qr code', 'wifi', 'png', 'svg'],
    component: 'QrCodeTool',
    howTo: [
      'Choose Text, URL, or Wi-Fi and fill in the fields.',
      'Pick an error-correction level. M is a reasonable default.',
      'Download the PNG or SVG. The quiet zone is white so the code still scans on a dark page.',
    ],
    faqs: [
      {
        question: 'How is a Wi-Fi code formatted?',
        answer:
          'As a WIFI: string with the security type, SSID, and password. Semicolons and backslashes in those fields are escaped. “None” omits the password.',
      },
      {
        question: 'Is the contents sent away to be drawn?',
        answer: 'No. The code is drawn in this tab. A long payload simply makes a denser symbol.',
      },
      {
        question: 'Which error correction should I pick?',
        answer:
          'L holds the most data and tolerates the least damage. H is the opposite. M fits most links and Wi-Fi cards.',
      },
    ],
  },
  {
    slug: 'lorem-ipsum',
    name: 'Lorem Ipsum',
    audience: 'dev',
    category: 'generate',
    description: 'Generate lorem ipsum by the word, sentence, or paragraph for layout and interface drafts.',
    keywords: ['lorem ipsum', 'placeholder', 'dummy text', 'filler'],
    component: 'LoremIpsum',
    howTo: [
      'Choose words, sentences, or paragraphs.',
      'Set a count and generate. Paragraphs are separated by a blank line.',
      'Copy the text into your draft.',
    ],
    faqs: [
      {
        question: 'Is this translated filler?',
        answer:
          'No. It is the traditional Latin-looking placeholder. It is not meaningful prose, and it is not localized.',
      },
      {
        question: 'Will the same count always look identical?',
        answer:
          'Word mode returns that many words from a fixed list, cycling if needed. Sentences and paragraphs vary in length, so two generations can differ.',
      },
      {
        question: 'How many can I generate at once?',
        answer: 'Up to 100 paragraphs, 100 sentences, or 500 words, which is enough for a layout without freezing the tab.',
      },
    ],
  },
  {
    slug: 'diff-checker',
    name: 'Diff Checker',
    audience: 'dev',
    category: 'text',
    description:
      'Compare two texts or JSON documents line by line, word by word, or formatted JSON with optional key sorting.',
    keywords: ['diff', 'compare', 'json diff', 'myers', 'word diff', 'line diff'],
    component: 'DiffChecker',
    wide: true,
    howTo: [
      'Paste the original text or JSON on the left and the changed version on the right.',
      'Choose Lines for a paired line view, Words for inline prose highlights, or JSON to pretty-print minified payloads before comparing.',
      'In JSON mode, leave “Sort object keys” on to ignore key-order changes, or toggle “Changes only” to hide unchanged lines.',
    ],
    faqs: [
      {
        question: 'How does JSON diff handle minified or single-line JSON?',
        answer:
          'JSON mode parses both sides, optionally sorts object keys alphabetically at every nesting level, and pretty-prints them into multi-line JSON before running the Myers line diff. Arrays keep their order.',
      },
      {
        question: 'Which algorithm is this?',
        answer:
          'A linear-space Myers shortest-edit-script, adapted from the MIT-licensed Toolspace project and credited in THIRD_PARTY_NOTICES. Very large inputs may anchor on unique lines or stop early, the same idea git uses, so the script stays fast and still accounts for every line.',
      },
      {
        question: 'Are the texts or JSON payloads uploaded?',
        answer: 'No. Both sides stay in this tab. Very long inputs are still compared locally, and the page only draws the first portion of a huge result.',
      },
    ],
  },
  {
    slug: 'regex-tester',
    name: 'Regex Tester',
    audience: 'dev',
    category: 'text',
    description:
      'Try a JavaScript regular expression against sample text and inspect each match, index, and capture group.',
    keywords: ['regex', 'regular expression', 'capture group', 'match', 'javascript'],
    component: 'RegexTester',
    wide: true,
    howTo: [
      'Enter a pattern and choose flags. This uses the JavaScript RegExp flavor.',
      'Paste the sample text. Matches update as you type.',
      'Open a match to see the full match, the index, numbered groups, and named groups.',
    ],
    faqs: [
      {
        question: 'Which regex dialect is this?',
        answer:
          'JavaScript. Lookbehind, named groups, and Unicode property escapes are available when this browser supports them. A pattern that works in Python or PCRE may still fail here.',
      },
      {
        question: 'Can a pattern freeze the tab?',
        answer:
          'Yes. A nested quantifier can take a long time. The page warns about some of those shapes, stops after 1,000 matches, and advances past an empty match so a global search cannot loop forever.',
      },
      {
        question: 'What does the g flag change?',
        answer:
          'With g, every non-overlapping match is listed. Without g, only the first match is listed. Other flags are passed through as you set them.',
      },
    ],
  },
  {
    slug: 'word-counter',
    name: 'Word Counter',
    audience: 'dev',
    category: 'text',
    description:
      'Count words, characters, sentences, and paragraphs, and estimate reading time at 220 words a minute.',
    keywords: ['word count', 'character count', 'reading time', 'sentences'],
    component: 'WordCounter',
    howTo: [
      'Paste or type the text.',
      'Read the counts. Characters are Unicode code points. UTF-16 code units are listed separately because that is what JavaScript’s string length uses.',
      'Use the reading time as a rough guide, not a measurement of your audience.',
    ],
    faqs: [
      {
        question: 'What counts as a word?',
        answer: 'A maximal run of non-whitespace. “well-known” is one word. An empty document is zero words.',
      },
      {
        question: 'How is reading time calculated?',
        answer: 'Word count divided by 220 words per minute, rounded. Under a minute stays “Under a minute”.',
      },
      {
        question: 'How are sentences split?',
        answer: 'On periods, question marks, and exclamation marks. Abbreviations can inflate the count. Paragraphs are blocks separated by a blank line.',
      },
    ],
  },
  {
    slug: 'unix-timestamp',
    name: 'Unix Timestamp',
    audience: 'dev',
    category: 'time',
    description:
      'Convert Unix time between seconds, milliseconds, UTC, and your local timezone, or turn a date into a timestamp.',
    keywords: ['unix time', 'epoch', 'timestamp', 'utc', 'milliseconds'],
    component: 'UnixTimestamp',
    howTo: [
      'Paste a timestamp. Auto treats 13-digit values as milliseconds and shorter values as seconds. You can force either unit.',
      'Read UTC, your local time, and the relative phrase.',
      'Or fill in a date and time to produce seconds and milliseconds, interpreted as local time or as UTC.',
    ],
    faqs: [
      {
        question: 'How does Auto tell seconds from milliseconds?',
        answer:
          'Values with an absolute value of 100 billion or more are treated as milliseconds. That covers ordinary 13-digit millisecond timestamps. Ten-digit values stay in seconds.',
      },
      {
        question: 'Which timezone is “local”?',
        answer: 'The timezone of the device viewing the page. UTC is shown separately and does not depend on that setting.',
      },
      {
        question: 'What date is timestamp 0?',
        answer: '1970-01-01 00:00:00 UTC. Negative timestamps are times before that instant.',
      },
    ],
  },
  {
    slug: 'csv-viewer',
    name: 'CSV Viewer',
    audience: 'data',
    category: 'tables',
    description:
      'Open a local CSV, TSV, or semicolon-separated file, then sort, filter, and read a short summary of each column.',
    keywords: ['csv', 'tsv', 'table', 'sort', 'filter', 'viewer', 'spreadsheet'],
    component: 'CsvViewer',
    wide: true,
    howTo: [
      'Paste a table or open a local file. The delimiter is guessed from the first line: comma, tab, or semicolon.',
      'Click a column heading to sort. Type in the filter to keep rows that contain that text.',
      'Open Column summary for filled, empty, distinct, and, when the values are numeric, min, max, and mean.',
    ],
    faqs: [
      {
        question: 'Is the file uploaded?',
        answer:
          'No. The browser reads it locally. Files over about 1.5 million characters are cut off with a notice, so a huge extract should be narrowed first.',
      },
      {
        question: 'Does the first row have to be a header?',
        answer:
          'By default, yes. Turn that off to treat the first row as data. Column names then become Column 1, Column 2, and so on.',
      },
      {
        question: 'How are numbers detected for the summary?',
        answer:
          'A column is treated as numeric when every non-empty cell parses as a finite number. Empty cells are counted separately and do not block that.',
      },
    ],
  },
  {
    slug: 'json-csv',
    name: 'JSON and CSV',
    audience: 'data',
    category: 'tables',
    description:
      'Turn a JSON array into CSV, or parse CSV (including quoted commas and newlines) into JSON. Conversion stays in the browser.',
    keywords: ['json to csv', 'csv to json', 'convert', 'spreadsheet'],
    component: 'JsonCsv',
    wide: true,
    howTo: [
      'Choose JSON to CSV or CSV to JSON.',
      'Paste the source. JSON should be an array of objects or an array of arrays. A single object becomes one row.',
      'Copy the result. Nested objects and arrays are written as JSON text inside a CSV cell.',
    ],
    faqs: [
      {
        question: 'Are CSV numbers turned into JSON numbers?',
        answer:
          'No. Every CSV field stays a string. Leading zeros and long identifiers survive. Parse numbers in your own code if you need to.',
      },
      {
        question: 'How are commas and quotes handled?',
        answer:
          'Fields that contain a comma, quote, or newline are wrapped in double quotes. A quote inside a field is doubled, which is the usual CSV rule.',
      },
      {
        question: 'What if the JSON objects have different keys?',
        answer:
          'The header is the first object’s keys, followed by any new keys from later objects. Missing cells are empty.',
      },
    ],
  },
  {
    slug: 'sql-csv',
    name: 'SQL on CSV',
    audience: 'data',
    category: 'tables',
    description:
      'Query a local CSV with SQL. DuckDB-WASM runs in the tab after a one-time download; the rows are not uploaded.',
    keywords: ['sql', 'duckdb', 'csv', 'query', 'group by', 'wasm'],
    component: 'SqlCsv',
    wide: true,
    howTo: [
      'Paste a CSV or open a local file. The columns are listed so you can quote them in SQL.',
      'Write a query against the table named data. Start from one of the suggested queries if you want a sketch.',
      'Run it. The first run downloads the query engine from jsDelivr (about 40 MB). The CSV is not part of that request. Later queries in this tab reuse the engine.',
    ],
    faqs: [
      {
        question: 'Does my table get uploaded?',
        answer:
          'No. The only network request is the DuckDB-WASM engine, and only the first time you run a query. The CSV is registered inside the tab and queried there. The engine is not bundled in the site because the binary is larger than Cloudflare Pages’ per-file limit.',
      },
      {
        question: 'What SQL can I use?',
        answer:
          'DuckDB SQL against one table named data. SELECT, WHERE, GROUP BY, ORDER BY, window functions, and aggregates are available. The result view shows the first 500 rows.',
      },
      {
        question: 'How do I refer to a column with a space?',
        answer:
          'Quote it with double quotes, as in "order id". The column list under the input shows the names the file actually has.',
      },
    ],
  },
  {
    slug: 'token-counter',
    name: 'Token Counter',
    audience: 'ai',
    category: 'estimates',
    description:
      'Estimate a GPT-style token count for a prompt, with character and word counts and a cost you can reprice per million tokens.',
    keywords: ['tokens', 'gpt', 'llm', 'prompt', 'cost', 'tiktoken'],
    component: 'TokenCounter',
    howTo: [
      'Paste a prompt or a completion.',
      'Read the approximate token count beside the exact character and word counts. The token figure is a heuristic, not tiktoken.',
      'Edit the price per million tokens. The cost lines apply that price to the same count, once as input and once as output.',
    ],
    faqs: [
      {
        question: 'Is this the same number ChatGPT would bill?',
        answer:
          'No. A real count needs that model’s tokenizer. This estimate treats short English words as one token, longer words as about four characters each, and each CJK, kana, or hangul character as one token. Expect it to be off, sometimes by about a fifth on English prose, and more on code.',
      },
      {
        question: 'Where does the price come from?',
        answer:
          'You type it. The default is only a placeholder so the arithmetic is visible. It is not a vendor’s current rate.',
      },
      {
        question: 'Is the prompt sent to a model?',
        answer: 'No. Counting happens in this tab. No model is called.',
      },
    ],
  },
  {
    slug: 'vram-estimator',
    name: 'VRAM Estimator',
    audience: 'ai',
    category: 'estimates',
    description:
      'Estimate weight and KV-cache memory from parameter count, precision, context length, and batch size. Labeled as an estimate.',
    keywords: ['vram', 'gpu memory', 'kv cache', 'quantization', 'llm'],
    component: 'VramEstimator',
    wide: true,
    howTo: [
      'Pick an architecture sketch or choose Custom and type the parameter count, layers, key/value heads, and head dimension.',
      'Set the precision, context length, and batch size. The overhead slider adds a fraction on top of the weights for framework slack.',
      'Read weights, KV cache, and the total in gibibytes. Compare them with the GPU sizes listed underneath.',
    ],
    faqs: [
      {
        question: 'What is included in the estimate?',
        answer:
          'Weight memory is parameter count times bytes per value. KV cache is 2 × layers × kv heads × head dim × context × batch × bytes per value, for the K and V tensors. An optional overhead is a percentage of the weights only.',
      },
      {
        question: 'What is left out?',
        answer:
          'Activations, CUDA graphs, allocator fragmentation, and the extra bytes some quantization schemes store. A model with a different layout than the sketch will not match this number. Treat it as a planning figure.',
      },
      {
        question: 'Why ask for key/value heads instead of all attention heads?',
        answer:
          'The cache stores keys and values. Grouped-query attention uses fewer of those heads than query heads, so the cache is smaller than a plain multi-head layout with the same width.',
      },
    ],
  },
  {
    slug: 'url-parser',
    name: 'URL Parser',
    audience: 'dev',
    category: 'encode',
    description:
      'Break a URL into protocol, host, port, path, hash, and editable query parameters, then copy the rebuilt URL.',
    keywords: ['url parser', 'query string', 'search params', 'uri', 'url builder'],
    component: 'UrlParser',
    howTo: [
      'Paste a full URL including its scheme, such as https://example.com/path?a=1.',
      'Inspect or edit the protocol, hostname, port, pathname, hash, or individual query parameters.',
      'Add or remove query parameters and copy the updated URL from the top bar.',
    ],
    faqs: [
      {
        question: 'Does this preserve duplicate query parameter keys?',
        answer:
          'Yes. Repeated keys such as tag=a&tag=b are listed as separate rows and kept in order when the URL is rebuilt.',
      },
      {
        question: 'Why does the URL need a scheme like https://?',
        answer:
          'The standard URL parser requires a scheme to separate protocol, host, and path unambiguously.',
      },
      {
        question: 'Is the URL sent to a server?',
        answer:
          'No. Parsing and rebuilding run entirely with the browser URL API inside this tab.',
      },
    ],
  },
  {
    slug: 'cron-explainer',
    name: 'Cron Explainer',
    audience: 'dev',
    category: 'time',
    description:
      'Explain a 5-field cron expression or macro in plain English and preview the next scheduled run times in local time or UTC.',
    keywords: ['cron', 'crontab', 'schedule', 'cron expression', 'next run'],
    component: 'CronExplainer',
    howTo: [
      'Enter a 5-field cron expression (minute, hour, day-of-month, month, day-of-week) or click a preset.',
      'Switch between Local time and UTC, and choose how many upcoming runs to list.',
      'Read the plain-English summary and copy the list of next run times.',
    ],
    faqs: [
      {
        question: 'Which cron dialect does this support?',
        answer:
          'Standard 5-field Unix cron expressions plus @hourly, @daily, @midnight, @weekly, @monthly, and @yearly macros. Named months (JAN–DEC) and weekdays (SUN–SAT, with 7 as Sunday) are supported.',
      },
      {
        question: 'How are day-of-month and day-of-week combined?',
        answer:
          'Following standard Vixie cron, when both fields are restricted (neither is *), a date matches if either the day-of-month or the day-of-week matches.',
      },
      {
        question: 'Does it account for my timezone?',
        answer:
          'Yes. Local mode uses this browser’s timezone and daylight-saving rules; UTC mode evaluates strictly in UTC.',
      },
    ],
  },
  {
    slug: 'json-tree',
    name: 'JSON Tree',
    audience: 'data',
    category: 'inspect',
    description:
      'Explore a local JSON document as an interactive collapsible tree, filter by key or value, and copy JSONPath expressions.',
    keywords: ['json tree', 'json viewer', 'jsonpath', 'explorer', 'collapsible'],
    component: 'JsonTree',
    wide: true,
    howTo: [
      'Paste a JSON document on the left or open a local .json file (up to 5 MB).',
      'Expand or collapse branches, or type in the filter box to narrow matching keys, values, and paths.',
      'Click any node to select its JSONPath expression and copy it.',
    ],
    faqs: [
      {
        question: 'Is my JSON file uploaded?',
        answer:
          'No. The file is read and parsed locally in this tab. Nothing is sent over the network.',
      },
      {
        question: 'How are keys with spaces formatted in JSONPath?',
        answer:
          'Identifier-safe keys use dot notation ($.user.name). Keys with spaces or punctuation use bracket notation ($["first name"]).',
      },
      {
        question: 'Why is there a 5 MB file limit?',
        answer:
          'Rendering tens of thousands of interactive tree nodes can slow down a browser tab, so files over 5 MB are refused.',
      },
    ],
  },
  {
    slug: 'descriptive-stats',
    name: 'Descriptive Statistics',
    audience: 'data',
    category: 'inspect',
    description:
      'Compute mean, median, quantiles, IQR, standard deviation, and a histogram from pasted numbers or a local CSV column.',
    keywords: ['statistics', 'mean', 'median', 'quantiles', 'histogram', 'standard deviation', 'iqr'],
    component: 'DescriptiveStats',
    wide: true,
    howTo: [
      'Paste numbers separated by commas, spaces, or newlines, or open a local CSV and pick a column.',
      'Adjust the histogram bin count to inspect the shape of the distribution.',
      'Read the summary metrics or copy the JSON summary.',
    ],
    faqs: [
      {
        question: 'Which quantile method is used?',
        answer:
          'Linear interpolation between adjacent order statistics (equivalent to NumPy’s default linear method and Excel’s PERCENTILE.INC).',
      },
      {
        question: 'What is the difference between sample and population standard deviation?',
        answer:
          'Sample standard deviation divides by n − 1 (Bessel’s correction), which is shown in the main card. Population standard deviation divides by n and is included in the JSON export.',
      },
      {
        question: 'Are CSV files uploaded to compute stats?',
        answer:
          'No. The CSV is parsed in your browser and never leaves this tab.',
      },
    ],
  },
  {
    slug: 'training-memory',
    name: 'Training Memory',
    audience: 'ai',
    category: 'estimates',
    description:
      'Estimate GPU memory for full fine-tuning, LoRA, and QLoRA across model weights, gradients, and optimizer states.',
    keywords: ['training vram', 'fine-tuning', 'lora', 'qlora', 'adamw', 'gpu memory'],
    component: 'TrainingMemory',
    wide: true,
    howTo: [
      'Choose Full fine-tuning, LoRA (16-bit base), or QLoRA (4-bit base).',
      'Enter the parameter count in billions, precision, optimizer, and (for adapters) trainable percentage.',
      'Read the weights, gradients, optimizer states, and total estimate in GiB alongside GPU fit targets.',
    ],
    faqs: [
      {
        question: 'Why does mixed-precision AdamW use so much memory?',
        answer:
          'Standard mixed-precision AdamW stores 16-bit weights and gradients plus FP32 master weights (4 bytes/param) and two FP32 moments (8 bytes/param) for every trainable parameter.',
      },
      {
        question: 'Are activations included in this calculation?',
        answer:
          'Only via the optional margin slider. Exact activation memory depends on batch size, sequence length, architecture, and whether gradient checkpointing is enabled.',
      },
      {
        question: 'How does QLoRA reduce memory?',
        answer:
          'QLoRA stores the frozen base weights in 4-bit (~0.5 bytes/param) and only allocates gradients and optimizer states for the small trainable adapter share.',
      },
    ],
  },
  {
    slug: 'rag-chunk-splitter',
    name: 'RAG Chunk Splitter',
    audience: 'ai',
    category: 'estimates',
    description:
      'Split text into overlapping chunks by heuristic token count or characters, preview chunk boundaries, and export as JSON.',
    keywords: ['rag', 'chunking', 'text splitter', 'overlap', 'embeddings', 'llm'],
    component: 'RagChunkSplitter',
    wide: true,
    howTo: [
      'Choose Tokens (estimated) or Characters, pick a split strategy, and set your target chunk size and overlap.',
      'Paste a document into Source text to inspect how chunks and highlighted overlaps fall.',
      'Copy an individual chunk or export all chunks as a JSON array.',
    ],
    faqs: [
      {
        question: 'Does this use an exact model tokenizer?',
        answer:
          'No. Token counts use the same fast browser-local heuristic as Token Counter. Treat token sizes as planning estimates rather than exact tokenizer counts.',
      },
      {
        question: 'What is highlighted at the start of chunks after the first?',
        answer:
          'The highlighted span shows the overlap carried over from the tail of the previous chunk so you can verify context continuity.',
      },
      {
        question: 'Is my document sent to an API?',
        answer:
          'No. Chunking runs locally in your browser tab.',
      },
    ],
  },
];

const categoryIds = new Set(categories.map((category) => category.id));

export function getAudience(id: AudienceId) {
  const audience = audiences.find((item) => item.id === id);
  if (!audience) throw new Error(`Unknown audience: ${id}`);
  return audience;
}

export function getCategory(id: CategoryId) {
  const category = categories.find((item) => item.id === id);
  if (!category) throw new Error(`Unknown category: ${id}`);
  return category;
}

export function getTool(slug: string): Tool | undefined {
  return tools.find((tool) => tool.slug === slug);
}

export function toolsInAudience(audience: AudienceId): Tool[] {
  return tools.filter((tool) => tool.audience === audience);
}

export function relatedTools(slug: string, limit = 3): Tool[] {
  const tool = getTool(slug);
  if (!tool) return [];
  const sameCategory = tools.filter((item) => item.slug !== slug && item.category === tool.category);
  const sameAudience = tools.filter(
    (item) => item.slug !== slug && item.audience === tool.audience && item.category !== tool.category,
  );
  return [...sameCategory, ...sameAudience].slice(0, limit);
}

export function assertRegistry(): void {
  const slugs = new Set<string>();
  for (const tool of tools) {
    if (slugs.has(tool.slug)) throw new Error(`Duplicate slug: ${tool.slug}`);
    slugs.add(tool.slug);
    if (!categoryIds.has(tool.category)) throw new Error(`Unknown category on ${tool.slug}`);
    const category = getCategory(tool.category);
    if (category.audience !== tool.audience) {
      throw new Error(`${tool.slug} audience does not match ${tool.category}`);
    }
  }
}
