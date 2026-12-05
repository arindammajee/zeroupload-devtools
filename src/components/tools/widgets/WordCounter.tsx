import { useMemo, useState } from 'react';
import { countText } from '../../../lib/tools/words';
import { Stat, TextAreaField } from '../ui';

export default function WordCounter() {
  const [input, setInput] = useState('A short paragraph for the counter.\n\nAnd a second one.');
  const counts = useMemo(() => countText(input), [input]);
  const items = [
    ['Words', String(counts.words)],
    ['Characters', String(counts.characters)],
    ['UTF-16 units', String(counts.codeUnits)],
    ['No spaces', String(counts.charactersNoSpaces)],
    ['Sentences', String(counts.sentences)],
    ['Paragraphs', String(counts.paragraphs)],
    ['Lines', String(counts.lines)],
    ['Reading time', counts.readingLabel],
  ];
  return (
    <div className="grid gap-4">
      <TextAreaField label="Text" value={input} onChange={setInput} hint="Reading time uses 220 words a minute." rows={10} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {items.map(([label, value]) => (
          <Stat key={label} label={label ?? ''} value={value ?? ''} />
        ))}
      </div>
    </div>
  );
}
