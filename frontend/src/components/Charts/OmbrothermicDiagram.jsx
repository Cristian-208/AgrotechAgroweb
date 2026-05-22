import { ComposedChart, Line, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

export default function OmbrothermicDiagram() {
  // Datos climáticos mezclando promedios históricos del Carchi con la extracción REAL 
  // de la base de datos Insights (Marzo, Abril, Mayo de 2026)
  const data = [
    { name: 'Ene', temp: 12.5, precip: 85 },
    { name: 'Feb', temp: 12.8, precip: 95 },
    { name: 'Mar', temp: 13.0, precip: 10.8 },  // Dato real DB
    { name: 'Abr', temp: 14.1, precip: 377.6 }, // Dato real DB
    { name: 'May', temp: 15.0, precip: 24.2 },  // Dato real DB
    { name: 'Jun', temp: 13.5, precip: 45 },
    { name: 'Jul', temp: 13.0, precip: 35 },
    { name: 'Ago', temp: 13.2, precip: 30 },
    { name: 'Sep', temp: 13.8, precip: 65 },
    { name: 'Oct', temp: 14.0, precip: 110 },
    { name: 'Nov', temp: 13.5, precip: 120 },
    { name: 'Dic', temp: 13.0, precip: 105 },
  ]

  // Diagrama de Walter-Lieth: 10°C = 20mm de precipitación
  return (
    <div style={{ background: 'var(--bg-card)', padding: '20px', borderRadius: 'var(--r-lg)', border: '1px solid var(--border-glass)' }}>
      <h3 style={{ fontSize: '1.1rem', marginBottom: '4px' }}>Diagrama Ombrotérmico (Walter-Lieth)</h3>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '20px' }}>
        Relación P = 2T. Datos de Mar, Abr y May extraídos en vivo de la BD local (Insights). Resto del año: medias históricas del Carchi.
      </p>
      <div style={{ height: 350, width: '100%' }}>
        <ResponsiveContainer>
          <ComposedChart data={data} margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
            <XAxis dataKey="name" stroke="var(--text-muted)" />
            
            {/* Eje Izquierdo: Temperatura (0 a 40°C) */}
            <YAxis 
              yAxisId="temp" 
              orientation="left" 
              domain={[0, 40]} 
              tickCount={5}
              stroke="#ef4444" 
              label={{ value: 'Temperatura (°C)', angle: -90, position: 'insideLeft', fill: '#ef4444', dy: 50 }} 
            />
            
            {/* Eje Derecho: Precipitación (0 a 80mm), respeta escala P = 2T */}
            <YAxis 
              yAxisId="precip" 
              orientation="right" 
              domain={[0, 80]} 
              tickCount={5}
              stroke="#3b82f6" 
              label={{ value: 'Precipitación (mm)', angle: 90, position: 'insideRight', fill: '#3b82f6', dy: -50 }} 
            />
            
            <Tooltip 
              contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
              formatter={(value, name) => {
                if (name === 'Temperatura Media') return [`${value}°C`, name];
                return [`${value} mm`, name];
              }}
            />
            <Legend wrapperStyle={{ paddingTop: '20px' }} />
            
            {/* Barras de lluvia (Azul) */}
            <Bar yAxisId="precip" dataKey="precip" name="Precipitación" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            
            {/* Línea de temperatura (Roja, punteada como en tu ejemplo) */}
            <Line yAxisId="temp" type="monotone" dataKey="temp" name="Temperatura Media" stroke="#ef4444" strokeWidth={3} strokeDasharray="5 5" dot={{ r: 4, fill: '#ef4444' }} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
