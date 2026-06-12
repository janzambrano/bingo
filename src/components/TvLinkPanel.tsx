interface TvLinkPanelProps {
  code: string | null;
  mode: 75 | 90;
}

export function TvLinkPanel({ code, mode }: TvLinkPanelProps) {
  const url = code ? `${window.location.origin}/${code}` : '';
  return (
    <section className="tv-link-panel">
      <div>
        <strong>Pantalla TV</strong>
        <span>{code ? `Bingo ${mode}` : 'Preparando enlace...'}</span>
      </div>
      {code && <strong className="tv-link-code">{code}</strong>}
      {code && <input readOnly value={url} onFocus={(event) => event.currentTarget.select()} aria-label="URL para pantalla TV" />}
      {code && <button type="button" onClick={() => void navigator.clipboard?.writeText(url)}>Copiar URL</button>}
    </section>
  );
}
