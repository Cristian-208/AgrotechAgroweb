import { useState, useEffect } from 'react'
import {
  useDatabaseStats,
  useMeasurements,
  useGlobalHistory,
  useAllDatabaseData,
} from '../hooks/useWeatherData'
import DataWrapper from '../components/AlertBanner/DataWrapper'

function formatTime(isoString) {
  if (!isoString) return '—'
  return new Date(isoString).toLocaleString('es-EC', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  })
}

function fmt(val, d = 2) {
  if (val === null || val === undefined) return '—'
  return Number(val).toFixed(d)
}

const HISTORY_COLS = [
  { key: 'temperatura', label: 'Temp' },
  { key: 'humedad', label: 'Hum %' },
  { key: 'lluvia', label: 'Lluvia' },
  { key: 'velocidad_viento', label: 'Viento' },
  { key: 'radiacion_solar', label: 'Rad' },
  { key: 'bateria', label: 'Bat' },
]

const LOCID_OPTIONS = [
  { locid: '', label: 'Todas las estaciones' },
  { locid: 105, label: 'Tulcán' },
  { locid: 101, label: 'Huaca' },
  { locid: 106, label: 'Cuba' },
  { locid: 104, label: 'Mira' },
  { locid: 103, label: 'Concepción' },
  { locid: 102, label: 'Cayambe' },
]

function DateFilters({ startDate, endDate, onStart, onEnd, onReset, dateMin, dateMax, filterDateMax, lastRecord }) {
  return (
    <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
      <div>
        <label style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block' }}>Desde</label>
        <input
          type="date"
          value={startDate}
          min={dateMin?.slice(0, 10)}
          max={dateMax?.slice(0, 10)}
          onChange={(e) => onStart(e.target.value)}
          style={inputStyle}
        />
      </div>
      <div>
        <label style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block' }}>Hasta</label>
        <input
          type="date"
          value={endDate}
          min={dateMin?.slice(0, 10)}
          max={filterDateMax?.slice(0, 10) || dateMax?.slice(0, 10)}
          onChange={(e) => onEnd(e.target.value)}
          style={inputStyle}
        />
      </div>
      <button type="button" className="btn btn-ghost" style={{ fontSize: '0.8rem' }} onClick={onReset}>
        Limpiar fechas
      </button>
      {dateMin && (
        <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
          BD: {dateMin.slice(0, 10)} → {filterDateMax?.slice(0, 10) || dateMax?.slice(0, 10)}
          {lastRecord && ` · Último dato: ${lastRecord}`}
        </span>
      )}
    </div>
  )
}

const inputStyle = {
  background: 'var(--bg-card)',
  border: '1px solid var(--border-glass)',
  color: 'var(--text-primary)',
  padding: '6px 10px',
  borderRadius: '6px',
  fontSize: '0.85rem',
}

function Pagination({ meta, page, setPage, loading }) {
  if (!meta?.total_rows) return null
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px', flexWrap: 'wrap', gap: '12px' }}>
      <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
        Página <strong>{meta.current_page}</strong> de <strong>{meta.total_pages?.toLocaleString()}</strong>
        {' '}— Total: <strong style={{ color: '#38bdf8' }}>{meta.total_rows?.toLocaleString()}</strong> registros (BD Insights)
      </div>
      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
        <button type="button" className="btn btn-ghost" onClick={() => setPage(1)} disabled={page <= 1 || loading}>
          « Primera
        </button>
        <button type="button" className="btn btn-ghost" onClick={() => setPage((p) => p - 1)} disabled={page <= 1 || loading}>
          ← Anterior
        </button>
        <span style={{ fontSize: '0.85rem', padding: '0 8px' }}>{page}</span>
        <button type="button" className="btn btn-ghost" onClick={() => setPage((p) => p + 1)} disabled={page >= meta.total_pages || loading}>
          Siguiente →
        </button>
        <button type="button" className="btn btn-ghost" onClick={() => setPage(meta.total_pages)} disabled={page >= meta.total_pages || loading}>
          Última »
        </button>
      </div>
    </div>
  )
}

function DbConnectionBanner({ stats, measMeta, error, statsLoading }) {
  const live = stats?.data_source === 'live' || measMeta?.data_source === 'live'
  const server = stats?.server || measMeta?.server || '—'
  const db = stats?.database || measMeta?.database || 'Insights'

  if (statsLoading) {
    return (
      <div style={{ padding: '12px 16px', borderRadius: '8px', background: 'rgba(56,189,248,0.1)', border: '1px solid rgba(56,189,248,0.3)', color: '#38bdf8', fontSize: '0.85rem' }}>
        Conectando a SQL Server {server}…
      </div>
    )
  }

  if (error) {
    return (
      <div style={{ padding: '12px 16px', borderRadius: '8px', background: 'rgba(220,38,38,0.15)', border: '1px solid rgba(220,38,38,0.4)', color: '#f87171' }}>
        ❌ Sin conexión a la BD: {error} — Verifica que el backend esté en el puerto 8000.
      </div>
    )
  }
  if (!live && !statsLoading) {
    return (
      <div style={{ padding: '12px 16px', borderRadius: '8px', background: 'rgba(234,179,8,0.15)', border: '1px solid rgba(234,179,8,0.4)', color: '#fbbf24' }}>
        ⚠️ Los datos NO vienen de la base de datos (modo simulado detectado).
      </div>
    )
  }
  return (
    <div style={{ padding: '12px 16px', borderRadius: '8px', background: 'rgba(34,197,94,0.12)', border: '1px solid rgba(34,197,94,0.35)', color: '#4ade80', fontSize: '0.85rem' }}>
      ✅ <strong>BD real conectada</strong> — Servidor {server} / {db} ·{' '}
      {(stats?.total_measurements ?? 0).toLocaleString()} registros en measurements.
      {' '}Los valores son <strong>estáticos</strong> (la BD no se actualiza en tiempo real; al refrescar verás los mismos datos).
    </div>
  )
}

export default function RawDataTable() {
  const [tab, setTab] = useState('all')
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(200)
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [locid, setLocid] = useState('')
  const resetPage = () => setPage(1)
  const { stats, loading: statsLoading, error: statsError } = useDatabaseStats()

  // NOTA: Se eliminó el filtro de fecha por defecto para que el usuario 
  // vea todos los 1.6 millones de registros al entrar, tal como solicitó.
  const { data: measData, loading: measLoading, error: measError } = useMeasurements(
    page, limit, startDate || null, endDate || null, locid || null
  )
  const { data: histData, loading: histLoading, error: histError } = useGlobalHistory(
    page, limit, startDate || null, endDate || null
  )
  const { data: allData, loading: recentLoading } = useAllDatabaseData(1, 50)

  const measurements = measData?.data ?? []
  const measMeta = measData?.meta ?? {}
  const history = histData?.data ?? []
  const histMeta = histData?.meta ?? {}
  const recent = allData?.recent ?? []

  const totalM = stats?.total_measurements ?? allData?.counts?.total_measurements ?? 0
  const meta = tab === 'all' ? measMeta : histMeta
  const loading = tab === 'all' ? measLoading : tab === 'grouped' ? histLoading : recentLoading
  const error = tab === 'all' ? measError : histError
  const isLive = measMeta?.data_source === 'live' && stats?.data_source === 'live'

  const tabStyle = (active) => ({
    padding: '8px 14px',
    borderRadius: '8px',
    border: active ? '1px solid rgba(56,189,248,0.5)' : '1px solid var(--border-glass)',
    background: active ? 'rgba(56,189,248,0.15)' : 'transparent',
    color: active ? '#38bdf8' : 'var(--text-muted)',
    cursor: 'pointer',
    fontWeight: active ? 700 : 500,
    fontSize: '0.82rem',
  })

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div>
        <h1 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '4px' }}>
          🗄️ Datos — Base Insights (SQL Server)
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
          {statsLoading ? 'Cargando totales…' : (
            <>
              <strong style={{ color: '#38bdf8' }}>{totalM.toLocaleString()}</strong> registros en measurements
              {' '}· {stats?.total_recent ?? 172} sensores actuales · datos estáticos de la BD UPEC
            </>
          )}
        </p>
      </div>

      <DbConnectionBanner stats={stats} measMeta={measMeta} statsLoading={statsLoading} error={statsError || measError} />

      <details className="card" style={{ padding: '14px 18px' }}>
        <summary style={{ cursor: 'pointer', fontWeight: 700, fontSize: '0.9rem' }}>
          📐 Diagrama ER — 37 tablas de Insights (relaciones completas)
        </summary>
        <div style={{ marginTop: '12px', fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
          <p style={{ marginBottom: '10px' }}>
            La BD tiene <strong>37 tablas</strong>. Esta página consulta el <strong>módulo meteorológico</strong> (4 tablas).
            El DER completo está en <code>docs/diagrama_entidad_relacion.md</code> (exportar PNG en mermaid.live).
          </p>
          <pre style={{
            background: 'rgba(0,0,0,0.25)', padding: '12px', borderRadius: '8px',
            overflow: 'auto', fontSize: '0.75rem', color: '#94a3b8',
          }}>
{`locations (LOCID, LOCNAME)
    │ 1:N  tags.LOCID → locations.LOCID
    ▼
tags (TAGID, LOCID, TAGNAME)
    │ 1:1  recentvalues.TAGID → tags.TAGID     ← Sensores actuales
    │ 1:N  measurements.TAGID → tags.TAGID     ← 1.6M registros
    ▼
recentvalues / measurements (TAGID, TIMEOFMEASUREMENT, MEASUREDVALUE)`}
          </pre>
          <table className="data-table" style={{ marginTop: '10px', fontSize: '0.78rem' }}>
            <thead>
              <tr>
                <th>Tabla A</th><th>Relación</th><th>Tabla B</th><th>Columnas JOIN</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>locations</td><td>1:N</td><td>tags</td><td>tags.LOCID = locations.LOCID</td></tr>
              <tr><td>tags</td><td>1:1</td><td>recentvalues</td><td>recentvalues.TAGID = tags.TAGID</td></tr>
              <tr><td>tags</td><td>1:N</td><td>measurements</td><td>measurements.TAGID = tags.TAGID</td></tr>
              <tr><td>locations</td><td>1:N</td><td>locations</td><td>PARENTLOCID → LOCID (jerarquía)</td></tr>
            </tbody>
          </table>
        </div>
      </details>

      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        <button type="button" style={tabStyle(tab === 'all')} onClick={() => { setTab('all'); resetPage() }}>
          Todos los registros ({totalM > 0 ? `${(totalM / 1e6).toFixed(2)}M` : '…'})
        </button>
        <button type="button" style={tabStyle(tab === 'grouped')} onClick={() => { setTab('grouped'); resetPage() }}>
          Agrupado por fecha
        </button>
        <button type="button" style={tabStyle(tab === 'recent')} onClick={() => setTab('recent')}>
          Sensores actuales (172)
        </button>
      </div>

      {tab !== 'recent' && (
        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <DateFilters
            startDate={startDate}
            endDate={endDate}
            onStart={(v) => { setStartDate(v); resetPage() }}
            onEnd={(v) => { setEndDate(v); resetPage() }}
            onReset={() => {
              setStartDate(stats?.date_max?.slice(0, 10) || '')
              setEndDate(stats?.filter_date_max?.slice(0, 10) || '')
              resetPage()
            }}
            dateMin={stats?.date_min}
            dateMax={stats?.date_max}
            filterDateMax={stats?.filter_date_max}
            lastRecord={stats?.date_max_last_record}
          />
          {tab === 'all' && (
            <div>
              <label style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block' }}>Estación</label>
              <select
                value={locid}
                onChange={(e) => { setLocid(e.target.value); resetPage() }}
                style={inputStyle}
              >
                {LOCID_OPTIONS.map((o) => (
                  <option key={o.locid} value={o.locid}>{o.label}</option>
                ))}
              </select>
            </div>
          )}
          <div>
            <label style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block' }}>Por página</label>
            <select value={limit} onChange={(e) => { setLimit(Number(e.target.value)); resetPage() }} style={inputStyle}>
              <option value={100}>100</option>
              <option value={200}>200</option>
              <option value={300}>300</option>
              <option value={500}>500</option>
            </select>
          </div>
        </div>
      )}

      <DataWrapper loading={loading && (tab === 'all' ? measurements.length === 0 : tab === 'grouped' ? history.length === 0 : recent.length === 0)} error={error && !isLive ? error : null}>
        {tab === 'all' && (
          <div className="table-container" style={{ maxHeight: '65vh', overflow: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>FECHA / HORA</th>
                  <th>ESTACIÓN</th>
                  <th>TAG BD</th>
                  <th>VARIABLE</th>
                  <th>VALOR</th>
                </tr>
              </thead>
              <tbody style={{ opacity: measLoading ? 0.6 : 1 }}>
                {measurements.map((r, i) => (
                  <tr key={`${r.locid}-${r.tagname}-${r.timestamp}-${i}`}>
                    <td style={{ color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{formatTime(r.timestamp)}</td>
                    <td>{r.station_name}</td>
                    <td style={{ fontFamily: 'monospace', fontSize: '0.78rem' }}>{r.tagname}</td>
                    <td>{r.variable}</td>
                    <td style={{ fontWeight: 600, color: r.tagname === 'Lluvia' && r.value > 0 ? '#38bdf8' : 'inherit' }}>
                      {fmt(r.value)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'grouped' && (
          <div className="table-container" style={{ maxHeight: '65vh', overflow: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>FECHA / HORA</th>
                  <th>ESTACIÓN</th>
                  {HISTORY_COLS.map((c) => <th key={c.key}>{c.label}</th>)}
                </tr>
              </thead>
              <tbody style={{ opacity: histLoading ? 0.6 : 1 }}>
                {history.map((r, i) => (
                  <tr key={`${r.station_id}-${r.timestamp}-${i}`}>
                    <td style={{ color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{formatTime(r.timestamp)}</td>
                    <td>{r.station_name}</td>
                    {HISTORY_COLS.map((c) => (
                      <td key={c.key} style={{ color: c.key === 'lluvia' && r[c.key] > 0 ? '#38bdf8' : 'inherit' }}>
                        {fmt(r[c.key], 1)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'recent' && (
          <div className="table-container" style={{ maxHeight: '65vh', overflow: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>ESTACIÓN</th>
                  <th>TAG BD</th>
                  <th>VARIABLE</th>
                  <th>VALOR</th>
                  <th>ÚLTIMA LECTURA</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((r, i) => (
                  <tr key={`${r.locid}-${r.tagname}-${i}`}>
                    <td>{r.station_name}</td>
                    <td style={{ fontFamily: 'monospace', fontSize: '0.78rem' }}>{r.tagname}</td>
                    <td>{r.variable}</td>
                    <td style={{ fontWeight: 600 }}>{fmt(r.value)}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{formatTime(r.timestamp)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab !== 'recent' && (
          <Pagination meta={meta} page={page} setPage={setPage} loading={loading} />
        )}
      </DataWrapper>
    </div>
  )
}
