import {
  LineChart, Line, AreaChart, Area, ComposedChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'

const VARIABLE_COLORS = {
  temperatura:      '#38bdf8',
  humedad:          '#34d399',
  lluvia:           '#60a5fa',
  velocidad_viento: '#a78bfa',
  radiacion_solar:  '#fbbf24',
  punto_de_rocio:   '#fb7185',
}

function spansMultipleDays(data) {
  if (!data || data.length < 2) return false
  const first = new Date(data[0].timestamp).toDateString()
  const last = new Date(data[data.length - 1].timestamp).toDateString()
  return first !== last
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  const d = new Date(label)
  const dateStr = d.toLocaleDateString('es-EC', { day: '2-digit', month: '2-digit', year: 'numeric' })
  const timeStr = d.toLocaleTimeString('es-EC', { hour: '2-digit', minute: '2-digit' })
  return (
    <div style={{
      background: 'rgba(15, 23, 42, 0.85)',
      border: '1px solid var(--border-glass)',
      borderRadius: 'var(--r-sm)',
      padding: '12px 16px',
      fontSize: '0.8rem',
      boxShadow: '0 4px 16px rgba(0, 0, 0, 0.4)',
      backdropFilter: 'blur(8px)',
      color: 'white'
    }}>
      <p style={{ color: 'var(--text-muted)', marginBottom: 8, fontWeight: 600, borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '4px' }}>
        📅 {dateStr} · ⏰ {timeStr}
      </p>
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.color, fontWeight: 600, display: 'flex', gap: '16px', justifyContent: 'space-between', marginTop: '4px' }}>
          <span>{p.name}:</span>
          <span>{p.value !== null && p.value !== undefined ? p.value.toFixed(1) : '—'} {p.unit}</span>
        </div>
      ))}
    </div>
  )
}

function XAxisFormatter(multiDay) {
  return (v) => {
    const d = new Date(v)
    return multiDay
      ? d.toLocaleDateString('es-EC', { month: '2-digit', day: '2-digit' }) + ' ' + d.toLocaleTimeString('es-EC', { hour: '2-digit', minute: '2-digit' })
      : d.toLocaleTimeString('es-EC', { hour: '2-digit', minute: '2-digit' })
  }
}

export function TemperatureChart({ data, type = 'humedad' }) {
  if (!data?.length) return null
  const multiDay = spansMultipleDays(data)
  
  const isHum = type === 'humedad'
  
  return (
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
        <defs>
          <linearGradient id="gradTemp" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%"  stopColor="#38bdf8" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#38bdf8" stopOpacity={0} />
          </linearGradient>
          {isHum ? (
            <linearGradient id="gradHum" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor="#34d399" stopOpacity={0.2} />
              <stop offset="95%" stopColor="#34d399" stopOpacity={0} />
            </linearGradient>
          ) : (
            <linearGradient id="gradDew" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor="#fb7185" stopOpacity={0.2} />
              <stop offset="95%" stopColor="#fb7185" stopOpacity={0} />
            </linearGradient>
          )}
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
        <XAxis
          dataKey="timestamp"
          tickFormatter={XAxisFormatter(multiDay)}
          stroke="var(--text-muted)"
          tick={{ fontSize: 11 }}
          interval="preserveStartEnd"
        />
        <YAxis yAxisId="left" stroke="#38bdf8" tick={{ fontSize: 11 }} unit="°C" />
        
        {isHum ? (
          <YAxis yAxisId="right" orientation="right" stroke="#34d399" tick={{ fontSize: 11 }} unit="%" domain={[0, 100]} />
        ) : (
          <YAxis yAxisId="right" orientation="right" stroke="#fb7185" tick={{ fontSize: 11 }} unit="°C" />
        )}

        <Tooltip content={<CustomTooltip />} />
        <Legend wrapperStyle={{ fontSize: '0.78rem', paddingTop: 8 }} />
        
        <Area yAxisId="left" type="monotone" dataKey="temperatura" name="Temperatura" fill="url(#gradTemp)" stroke="#38bdf8" strokeWidth={2} unit="°C" dot={false} activeDot={{ r: 6, strokeWidth: 0 }} connectNulls={true} />
        
        {isHum ? (
          <Area yAxisId="right" type="monotone" dataKey="humedad" name="Humedad Relativa" fill="url(#gradHum)" stroke="#34d399" strokeWidth={1.5} unit="%" dot={false} strokeDasharray="4 2" activeDot={{ r: 5, strokeWidth: 0 }} connectNulls={true} />
        ) : (
          <Area yAxisId="right" type="monotone" dataKey="punto_de_rocio" name="Punto de rocío" fill="url(#gradDew)" stroke="#fb7185" strokeWidth={1.5} unit="°C" dot={false} strokeDasharray="4 2" activeDot={{ r: 5, strokeWidth: 0 }} connectNulls={true} />
        )}
      </AreaChart>
    </ResponsiveContainer>
  )
}

export function HumidityRainChart({ data }) {
  if (!data?.length) return null
  const multiDay = spansMultipleDays(data)
  return (
    <ResponsiveContainer width="100%" height={220}>
      <ComposedChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
        <defs>
          <linearGradient id="gradHum" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%"  stopColor="#34d399" stopOpacity={0.15} />
            <stop offset="95%" stopColor="#34d399" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
        <XAxis
          dataKey="timestamp"
          tickFormatter={XAxisFormatter(multiDay)}
          stroke="var(--text-muted)"
          tick={{ fontSize: 11 }}
          interval="preserveStartEnd"
        />
        <YAxis yAxisId="humedad" stroke="var(--text-muted)" tick={{ fontSize: 11 }} unit="%" domain={[0, 100]} />
        <YAxis yAxisId="lluvia" orientation="right" stroke="#60a5fa" tick={{ fontSize: 11 }} unit=" mm" domain={[0, 'auto']} />
        <Tooltip content={<CustomTooltip />} />
        <Legend wrapperStyle={{ fontSize: '0.78rem', paddingTop: 8 }} />
        <Area yAxisId="humedad" type="monotone" dataKey="humedad" name="Humedad" fill="url(#gradHum)" stroke="#34d399" strokeWidth={2} unit="%" dot={false} activeDot={{ r: 6, strokeWidth: 0 }} connectNulls={true} />
        <Bar yAxisId="lluvia" dataKey="lluvia" name="Lluvia" fill="#60a5fa" radius={[3, 3, 0, 0]} unit=" mm" maxBarSize={24} />
      </ComposedChart>
    </ResponsiveContainer>
  )
}

export function WindSolarChart({ data }) {
  if (!data?.length) return null
  const multiDay = spansMultipleDays(data)
  return (
    <ResponsiveContainer width="100%" height={220}>
      <ComposedChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
        <defs>
          <linearGradient id="gradSolar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%"  stopColor="#fbbf24" stopOpacity={0.2} />
            <stop offset="95%" stopColor="#fbbf24" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="gradViento" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%"  stopColor="#a78bfa" stopOpacity={0.15} />
            <stop offset="95%" stopColor="#a78bfa" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
        <XAxis
          dataKey="timestamp"
          tickFormatter={XAxisFormatter(multiDay)}
          stroke="var(--text-muted)"
          tick={{ fontSize: 11 }}
          interval="preserveStartEnd"
        />
        <YAxis yAxisId="viento" stroke="var(--text-muted)" tick={{ fontSize: 11 }} unit=" m/s" />
        <YAxis yAxisId="solar"  stroke="var(--text-muted)" tick={{ fontSize: 11 }} orientation="right" unit=" W" />
        <Tooltip content={<CustomTooltip />} />
        <Legend wrapperStyle={{ fontSize: '0.78rem', paddingTop: 8 }} />
        <Area yAxisId="viento" type="monotone" dataKey="velocidad_viento" name="Viento" fill="url(#gradViento)" stroke="#a78bfa" strokeWidth={2} unit=" m/s" dot={false} activeDot={{ r: 6, strokeWidth: 0 }} connectNulls={true} />
        <Area yAxisId="solar"  type="monotone" dataKey="radiacion_solar"  name="Radiación" fill="url(#gradSolar)" stroke="#fbbf24" strokeWidth={1.5} unit=" W/m²" dot={false} activeDot={{ r: 5, strokeWidth: 0 }} connectNulls={true} />
      </ComposedChart>
    </ResponsiveContainer>
  )
}
