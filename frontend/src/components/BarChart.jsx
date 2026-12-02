export function BarChart({ title, data = {} }) {
  const entries = Object.entries(data).sort((a, b) => b[1] - a[1]);
  const maximum = Math.max(1, ...entries.map(([, value]) => value));

  return (
    <section class="panel chart-panel" aria-label={title}>
      <h2>{title}</h2>
      {!entries.length ? (
        <p class="muted">Não há dados para exibir.</p>
      ) : (
        <ul class="bar-chart">
          {entries.map(([label, value]) => (
            <li key={label}>
              <div class="bar-label">
                <span>{label}</span>
                <strong>{value}</strong>
              </div>
              <div class="bar-track" aria-hidden="true">
                <div class="bar-fill" style={{ width: `${(value / maximum) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
