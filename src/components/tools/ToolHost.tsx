import { useEffect, useState, type ComponentType } from 'react';

const modules = import.meta.glob('./widgets/*.tsx') as Record<string, () => Promise<{ default: ComponentType }>>;

export default function ToolHost({ component }: { component: string }) {
  const [Widget, setWidget] = useState<ComponentType | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = modules[`./widgets/${component}.tsx`];
    if (!load) {
      setError('This tool is listed, but its interface is missing.');
      return;
    }
    let cancel = false;
    load()
      .then((mod) => {
        if (!cancel) setWidget(() => mod.default);
      })
      .catch(() => {
        if (!cancel) setError('This tool failed to load.');
      });
    return () => {
      cancel = true;
    };
  }, [component]);

  if (error) {
    return (
      <p role="alert" className="rounded-lg border border-danger/40 bg-danger-soft px-3 py-2 text-sm">
        {error}
      </p>
    );
  }
  if (!Widget) {
    return (
      <div className="grid gap-3" aria-busy="true" aria-live="polite">
        <p className="text-sm text-muted">Loading tool…</p>
        <div className="h-32 rounded-lg border border-line bg-raised" />
      </div>
    );
  }
  return <Widget />;
}
