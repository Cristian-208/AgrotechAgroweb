import { sanitizeReading, VARIABLE_CONFIG } from '../../constants/stations'
import { useNavigate } from 'react-router-dom'
import styles from './StationCard.module.css'

const ALERT_COLORS = {
  CRITICO:  { bg: 'rgba(220,38,38,0.12)',  border: 'rgba(220,38,38,0.4)' },
  ALTO:     { bg: 'rgba(234,88,12,0.12)',  border: 'rgba(234,88,12,0.4)' },
  MODERADO: { bg: 'rgba(217,119,6,0.12)', border: 'rgba(217,119,6,0.35)' },
  BAJO:     { bg: '',                      border: '' },
}

function MetricChip({ variable, value, disponible = true }) {
  const cfg = VARIABLE_CONFIG[variable]
  if (!cfg || cfg.available === false) return null
  const safe = disponible ? sanitizeReading(variable, value) : null
  return (
    <div className={styles.chip}>
      <span className={styles.chipIcon}>{cfg.icon}</span>
      <div>
        <div className={styles.chipValue}>
          {safe !== null ? `${safe} ${cfg.unit}` : '—'}
        </div>
        <div className={styles.chipLabel}>{cfg.label}</div>
      </div>
    </div>
  )
}

export default function StationCard({ station }) {
  const navigate = useNavigate()
  if (!station) return null

  const riesgo = station.riesgo_helada?.nivel ?? 'BAJO'
  const colors = ALERT_COLORS[riesgo] ?? ALERT_COLORS.BAJO

  return (
    <article
      className={`card ${styles.card}`}
      style={{
        background: colors.bg || undefined,
        borderColor: colors.border || undefined,
        cursor: 'pointer',
      }}
      onClick={() => navigate(`/estacion/${station.station_id}`)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && navigate(`/estacion/${station.station_id}`)}
      aria-label={`Ver detalle de ${station.station_name}`}
    >
      {/* Encabezado */}
      <div className={styles.header}>
        <div>
          <h2 className={styles.name}>{station.station_name}</h2>
          <p className={styles.meta}>
            {station.riesgo_helada?.nivel !== 'BAJO' && (
              <span className={`badge badge-${riesgo === 'CRITICO' ? 'critical' : riesgo === 'ALTO' ? 'high' : 'warning'}`}>
                {riesgo}
              </span>
            )}
          </p>
        </div>
        <div className={styles.tempBig}>
          {sanitizeReading('temperatura', station.temperatura) !== null
            ? `${sanitizeReading('temperatura', station.temperatura)}°C`
            : '—'}
        </div>
      </div>

      {/* Grid de métricas */}
      <div className={styles.metrics}>
        <MetricChip variable="humedad"          value={station.humedad} />
        <MetricChip
          variable="lluvia"
          value={station.lluvia}
          disponible={station.lluvia_disponible !== false}
        />
        <MetricChip variable="velocidad_viento" value={station.velocidad_viento} />
        <MetricChip variable="radiacion_solar"  value={station.radiacion_solar} />
      </div>

      {/* Alertas activas */}
      {station.alertas?.length > 0 && (
        <div className={styles.alertList}>
          {station.alertas.map((a, i) => (
            <div key={i} className={styles.alertItem} style={{ color: a.color }}>
              {a.icono} {a.titulo}
            </div>
          ))}
        </div>
      )}

      {/* Recomendación de riego */}
      {station.riego && (
        <div className={styles.riego}>
          <span>{station.riego.emoji}</span>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            {station.riego.mensaje}
          </span>
        </div>
      )}

      {/* Timestamp */}
      <div className={styles.footer}>
        <span className="text-xs text-muted">
          {station.timestamp
            ? new Date(station.timestamp).toLocaleTimeString('es-EC', { hour: '2-digit', minute: '2-digit' })
            : '—'}
        </span>
        <span className="text-xs text-muted">Ver detalle →</span>
      </div>
    </article>
  )
}
