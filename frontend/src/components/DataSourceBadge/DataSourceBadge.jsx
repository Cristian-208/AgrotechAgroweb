/**
 * DataSourceBadge — muestra si los datos vienen de la BD real o son mock.
 * El jurado siempre pregunta "¿esto es real?". Este badge responde visualmente.
 */
export default function DataSourceBadge({ source, lastUpdated }) {
  const config = {
    live:          { label: 'BD real (estático)', cls: 'badge-live',     dot: '🟢' },
    mock:          { label: 'Datos simulados',    cls: 'badge-mock',     dot: '🟡' },
    mock_fallback: { label: 'Modo respaldo',      cls: 'badge-fallback', dot: '🟣' },
    error:         { label: 'Error de BD',        cls: 'badge-critical', dot: '🔴' },
  }
  const c = config[source] ?? { label: 'Conectando...', cls: 'badge-mock', dot: '⚫' }

  const timeStr = lastUpdated
    ? lastUpdated.toLocaleTimeString('es-EC', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    : null

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '2px' }}>
      <span className={`badge ${c.cls}`}>
        {c.dot} {c.label}
      </span>
      {timeStr && (
        <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
          Actualizado {timeStr}
        </span>
      )}
    </div>
  )
}
