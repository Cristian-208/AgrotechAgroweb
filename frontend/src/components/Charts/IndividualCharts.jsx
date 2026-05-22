import React from 'react';
import {
  AreaChart, Area, BarChart, Bar, ScatterChart, Scatter,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ZAxis
} from 'recharts';

function spansMultipleDays(data) {
  if (!data || data.length < 2) return false;
  const first = new Date(data[0].timestamp).toDateString();
  const last = new Date(data[data.length - 1].timestamp).toDateString();
  return first !== last;
}

function XAxisFormatter(multiDay) {
  return (v) => {
    const d = new Date(v);
    return multiDay
      ? d.toLocaleDateString('es-EC', { month: '2-digit', day: '2-digit' }) + ' ' + d.toLocaleTimeString('es-EC', { hour: '2-digit', minute: '2-digit' })
      : d.toLocaleTimeString('es-EC', { hour: '2-digit', minute: '2-digit' });
  }
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const d = new Date(label);
  const dateStr = d.toLocaleDateString('es-EC', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const timeStr = d.toLocaleTimeString('es-EC', { hour: '2-digit', minute: '2-digit' });
  return (
    <div style={{
      background: 'rgba(15, 23, 42, 0.85)', border: '1px solid var(--border-glass)', borderRadius: 'var(--r-sm)',
      padding: '12px 16px', fontSize: '0.8rem', boxShadow: '0 4px 16px rgba(0, 0, 0, 0.4)', backdropFilter: 'blur(8px)', color: 'white'
    }}>
      <p style={{ color: 'var(--text-muted)', marginBottom: 8, fontWeight: 600, borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '4px' }}>
        📅 {dateStr} · ⏰ {timeStr}
      </p>
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.color || p.fill, fontWeight: 600, display: 'flex', gap: '16px', justifyContent: 'space-between', marginTop: '4px' }}>
          <span>{p.name}:</span>
          <span>{p.value !== null && p.value !== undefined ? Number(p.value).toFixed(1) : '—'} {p.unit}</span>
        </div>
      ))}
    </div>
  );
}

// 1. Temperatura
export function SingleTemperatureChart({ data }) {
  if (!data?.length) return null;
  const multiDay = spansMultipleDays(data);
  return (
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
        <defs>
          <linearGradient id="gTemp" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/><stop offset="95%" stopColor="#ef4444" stopOpacity={0}/></linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
        <XAxis dataKey="timestamp" tickFormatter={XAxisFormatter(multiDay)} stroke="var(--text-muted)" tick={{ fontSize: 11 }} interval="preserveStartEnd" />
        <YAxis stroke="var(--text-muted)" tick={{ fontSize: 11 }} unit="°C" />
        <Tooltip content={<CustomTooltip />} />
        <Area type="monotone" dataKey="temperatura" name="Temperatura" fill="url(#gTemp)" stroke="#ef4444" strokeWidth={2} unit="°C" dot={false} connectNulls />
      </AreaChart>
    </ResponsiveContainer>
  );
}

// 2. Velocidad del Viento
export function SingleWindSpeedChart({ data }) {
  if (!data?.length) return null;
  const multiDay = spansMultipleDays(data);
  return (
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
        <defs>
          <linearGradient id="gWind" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/><stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/></linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
        <XAxis dataKey="timestamp" tickFormatter={XAxisFormatter(multiDay)} stroke="var(--text-muted)" tick={{ fontSize: 11 }} interval="preserveStartEnd" />
        <YAxis stroke="var(--text-muted)" tick={{ fontSize: 11 }} unit=" m/s" />
        <Tooltip content={<CustomTooltip />} />
        <Area type="monotone" dataKey="velocidad_viento" name="Vel. Viento" fill="url(#gWind)" stroke="#8b5cf6" strokeWidth={2} unit=" m/s" dot={false} connectNulls />
      </AreaChart>
    </ResponsiveContainer>
  );
}

// 3. Humedad Relativa
export function SingleHumidityChart({ data }) {
  if (!data?.length) return null;
  const multiDay = spansMultipleDays(data);
  return (
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
        <defs>
          <linearGradient id="gHum" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/><stop offset="95%" stopColor="#10b981" stopOpacity={0}/></linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
        <XAxis dataKey="timestamp" tickFormatter={XAxisFormatter(multiDay)} stroke="var(--text-muted)" tick={{ fontSize: 11 }} interval="preserveStartEnd" />
        <YAxis stroke="var(--text-muted)" tick={{ fontSize: 11 }} unit="%" domain={[0,100]} />
        <Tooltip content={<CustomTooltip />} />
        <Area type="monotone" dataKey="humedad" name="Humedad Rel." fill="url(#gHum)" stroke="#10b981" strokeWidth={2} unit="%" dot={false} connectNulls />
      </AreaChart>
    </ResponsiveContainer>
  );
}

// 4. Radiación Solar
export function SingleSolarRadiationChart({ data }) {
  if (!data?.length) return null;
  const multiDay = spansMultipleDays(data);
  return (
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
        <defs>
          <linearGradient id="gSol" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3}/><stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/></linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
        <XAxis dataKey="timestamp" tickFormatter={XAxisFormatter(multiDay)} stroke="var(--text-muted)" tick={{ fontSize: 11 }} interval="preserveStartEnd" />
        <YAxis stroke="var(--text-muted)" tick={{ fontSize: 11 }} unit=" W/m²" />
        <Tooltip content={<CustomTooltip />} />
        <Area type="monotone" dataKey="radiacion_solar" name="Radiación Solar" fill="url(#gSol)" stroke="#f59e0b" strokeWidth={2} unit=" W/m²" dot={false} connectNulls />
      </AreaChart>
    </ResponsiveContainer>
  );
}

// 5. Punto de Rocío
export function SingleDewPointChart({ data }) {
  if (!data?.length) return null;
  const multiDay = spansMultipleDays(data);
  return (
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
        <defs>
          <linearGradient id="gDew" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#f43f5e" stopOpacity={0.3}/><stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/></linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
        <XAxis dataKey="timestamp" tickFormatter={XAxisFormatter(multiDay)} stroke="var(--text-muted)" tick={{ fontSize: 11 }} interval="preserveStartEnd" />
        <YAxis stroke="var(--text-muted)" tick={{ fontSize: 11 }} unit="°C" />
        <Tooltip content={<CustomTooltip />} />
        <Area type="monotone" dataKey="punto_de_rocio" name="Punto Rocío" fill="url(#gDew)" stroke="#f43f5e" strokeWidth={2} unit="°C" dot={false} connectNulls />
      </AreaChart>
    </ResponsiveContainer>
  );
}

// 6. Dirección del Viento (ScatterPlot con flechas)
const WindArrow = (props) => {
  const { cx, cy, payload } = props;
  const deg = payload.dir_viento || 0;
  return (
    <g transform={`translate(${cx}, ${cy}) rotate(${deg})`}>
      <path d="M 0,-6 L 4,4 L 0,2 L -4,4 Z" fill="#64748b" />
    </g>
  );
};

export function WindDirectionScatterChart({ data }) {
  if (!data?.length) return null;
  const multiDay = spansMultipleDays(data);
  
  // Custom Y Axis ticks for directions
  const directionTicks = [0, 90, 180, 270, 360];
  const formatDirection = (val) => {
    if (val === 0 || val === 360) return 'N';
    if (val === 90) return 'E';
    if (val === 180) return 'S';
    if (val === 270) return 'W';
    return val;
  };

  return (
    <ResponsiveContainer width="100%" height={220}>
      <ScatterChart margin={{ top: 15, right: 10, left: -10, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
        <XAxis dataKey="timestamp" type="category" allowDuplicatedCategory={false} tickFormatter={XAxisFormatter(multiDay)} stroke="var(--text-muted)" tick={{ fontSize: 11 }} interval="preserveStartEnd" />
        <YAxis dataKey="dir_viento" type="number" domain={[0, 360]} ticks={directionTicks} tickFormatter={formatDirection} stroke="var(--text-muted)" tick={{ fontSize: 11 }} unit="°" />
        <ZAxis dataKey="dir_viento" range={[50, 50]} />
        <Tooltip content={<CustomTooltip />} cursor={{ strokeDasharray: '3 3' }} />
        <Scatter name="Dir. Viento" data={data} shape={<WindArrow />} unit="°" />
      </ScatterChart>
    </ResponsiveContainer>
  );
}

// 7. Lluvia (Barras)
export function SingleRainChart({ data }) {
  if (!data?.length) return null;
  const multiDay = spansMultipleDays(data);
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
        <XAxis dataKey="timestamp" tickFormatter={XAxisFormatter(multiDay)} stroke="var(--text-muted)" tick={{ fontSize: 11 }} interval="preserveStartEnd" />
        <YAxis stroke="var(--text-muted)" tick={{ fontSize: 11 }} unit=" mm" />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(56, 189, 248, 0.1)' }} />
        <Bar dataKey="lluvia" name="Lluvia" fill="#38bdf8" radius={[2, 2, 0, 0]} unit=" mm" maxBarSize={30} />
      </BarChart>
    </ResponsiveContainer>
  );
}
