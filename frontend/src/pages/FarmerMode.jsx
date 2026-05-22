import React, { useState } from 'react'
import { useAllStations, useStationHistory } from '../hooks/useWeatherData'
import { generateForecastFromHistory } from '../utils/forecastCalculator'
import DataWrapper from '../components/AlertBanner/DataWrapper'
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer } from 'recharts'
import './FarmerMode.css'

const CROP_ZONES = {
  'Tulcán': [
    { name: 'Papa', temp: '8 °C – 15 °C', icon: '🥔' },
    { name: 'Cebada', temp: '7 °C – 15 °C', icon: '🌾' },
    { name: 'Trigo', temp: '10 °C – 18 °C', icon: '🌾' },
    { name: 'Haba', temp: '8 °C – 16 °C', icon: '🌱' },
    { name: 'Arveja', temp: '10 °C – 18 °C', icon: '🫛' },
    { name: 'Quinua', temp: '5 °C – 15 °C', icon: '🌾' },
    { name: 'Oca', temp: '6 °C – 14 °C', icon: '🍠' },
    { name: 'Melloco', temp: '7 °C – 15 °C', icon: '🥔' },
    { name: 'Mashua', temp: '6 °C – 14 °C', icon: '🥔' },
    { name: 'Brócoli', temp: '10 °C – 18 °C', icon: '🥦' },
    { name: 'Col', temp: '10 °C – 17 °C', icon: '🥬' },
    { name: 'Zanahoria', temp: '8 °C – 18 °C', icon: '🥕' },
    { name: 'Lechuga', temp: '7 °C – 18 °C', icon: '🥬' },
    { name: 'Frutilla', temp: '10 °C – 20 °C', icon: '🍓' },
    { name: 'Pastos para leche', temp: '8 °C – 16 °C', icon: '🐄' },
  ],
  'Mira': [
    { name: 'Caña de azúcar', temp: '20 °C – 32 °C', icon: '🎋' },
    { name: 'Aguacate', temp: '16 °C – 24 °C', icon: '🥑' },
    { name: 'Mango', temp: '24 °C – 30 °C', icon: '🥭' },
    { name: 'Limón', temp: '18 °C – 30 °C', icon: '🍋' },
    { name: 'Mandarina', temp: '18 °C – 28 °C', icon: '🍊' },
    { name: 'Maíz duro', temp: '18 °C – 27 °C', icon: '🌽' },
    { name: 'Frejol', temp: '16 °C – 24 °C', icon: '🫘' },
    { name: 'Yuca', temp: '20 °C – 30 °C', icon: '🥔' },
    { name: 'Tomate riñón', temp: '18 °C – 26 °C', icon: '🍅' },
    { name: 'Pimiento', temp: '18 °C – 28 °C', icon: '🫑' },
    { name: 'Sandía', temp: '22 °C – 30 °C', icon: '🍉' },
    { name: 'Melón', temp: '22 °C – 30 °C', icon: '🍈' },
    { name: 'Maracuyá', temp: '20 °C – 28 °C', icon: '🟡' },
    { name: 'Papaya', temp: '22 °C – 32 °C', icon: '🥭' },
    { name: 'Café', temp: '18 °C – 24 °C', icon: '☕' },
    { name: 'Plátano', temp: '22 °C – 30 °C', icon: '🍌' },
  ],
  'Cayambe': [
    { name: 'Papa', temp: '10 °C – 18 °C', icon: '🥔' },
    { name: 'Maíz suave', temp: '12 °C – 20 °C', icon: '🌽' },
    { name: 'Cebolla paiteña', temp: '12 °C – 22 °C', icon: '🧅' },
    { name: 'Brócoli', temp: '10 °C – 18 °C', icon: '🥦' },
    { name: 'Coliflor', temp: '10 °C – 18 °C', icon: '🥦' },
    { name: 'Zanahoria', temp: '10 °C – 20 °C', icon: '🥕' },
    { name: 'Lechuga', temp: '8 °C – 18 °C', icon: '🥬' },
    { name: 'Espinaca', temp: '8 °C – 18 °C', icon: '🥬' },
    { name: 'Frutilla', temp: '10 °C – 20 °C', icon: '🍓' },
    { name: 'Tomate de árbol', temp: '12 °C – 20 °C', icon: '🍅' },
    { name: 'Babaco', temp: '10 °C – 18 °C', icon: '🍈' },
    { name: 'Mora', temp: '12 °C – 20 °C', icon: '🫐' },
    { name: 'Chocho', temp: '8 °C – 16 °C', icon: '🫘' },
    { name: 'Quinua', temp: '6 °C – 16 °C', icon: '🌾' },
    { name: 'Flores (rosas)', temp: '14 °C – 22 °C', icon: '🌹' },
  ]
}

function getCropsForStation(name) {
  if (!name) return []
  if (['Tulcán', 'Huaca', 'Santa Martha de Cuba', 'Cuba'].some(n => name.includes(n))) return CROP_ZONES['Tulcán']
  if (['Mira', 'La Concepción', 'Concepcion'].some(n => name.includes(n))) return CROP_ZONES['Mira']
  if (name.includes('Cayambe')) return CROP_ZONES['Cayambe']
  return []
}

// Los datos se obtendrán ahora directamente de la API estadística

import { useEffect } from 'react'

export default function FarmerMode() {
  const { data, loading, error } = useAllStations()
  const stations = data?.stations ?? []
  
  const [selectedStationId, setSelectedStationId] = useState(null)
  
  const station = selectedStationId 
    ? stations.find(s => s.station_id === selectedStationId)
    : stations[0]

  const { data: historyData } = useStationHistory(station?.station_id, 48)

  if (loading || !station) {
    return <DataWrapper loading={true} error={error} minHeight="100vh" />
  }

  const temp = station.temperatura?.toFixed(0) ?? '--'
  const hum = station.humedad?.toFixed(0) ?? '--'
  const viento = station.velocidad_viento?.toFixed(0) ?? '--'
  const presion = station.presion?.toFixed(0) ?? '1012'
  const currentDate = new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })
  const currentTime = new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
  const crops = getCropsForStation(station.station_name)
  
  const forecastList = generateForecastFromHistory(historyData)
  const acumulado = historyData ? historyData.reduce((acc, curr) => acc + (curr.lluvia || 0), 0).toFixed(1) : 0

  return (
    <div className="farmer-dashboard-container">
      <div className="station-selector">
        {stations.map(s => (
          <button 
            key={s.station_id} 
            className={`station-btn ${station.station_id === s.station_id ? 'active' : ''}`}
            onClick={() => setSelectedStationId(s.station_id)}
          >
            {s.station_name}
          </button>
        ))}
      </div>

      <header className="farmer-header">
        <div className="farmer-header-title">
          <span>📍</span> Estación Meteorológica - {station.station_name}
        </div>
        <div className="farmer-header-date">
          <span>📅 {currentDate}</span>
          <span>🕘 {currentTime} a. m.</span>
        </div>
      </header>

      <div className="farmer-grid">
        
        {/* Condiciones Ideales */}
        <div className="f-card f-condiciones">
          <span style={{ fontSize: '2rem', marginRight: '16px' }}>🌱</span>
          <div>
            <div style={{ fontWeight: 800, fontSize: '1.1rem' }}>Condiciones ideales para el desarrollo de tu cultivo hoy</div>
            <div style={{ color: '#475569', fontSize: '0.9rem' }}>Aprovecha las condiciones de la mañana para labores de campo.</div>
          </div>
        </div>

        {/* Clima Actual */}
        <div className="f-card f-clima-actual">
          <div className="clima-main">
            <span style={{ fontSize: '5rem' }}>☀️</span>
            <div>
              <div className="clima-temp">{temp}°</div>
              <div className="clima-desc">Despejado</div>
              <div className="clima-sens">Sensación térmica {temp}°</div>
            </div>
          </div>
          <div className="clima-metrics">
            <div className="clima-metric-item">
              <span>💧</span>
              <div>
                <div className="clima-metric-lbl">Humedad</div>
                <div className="clima-metric-val">{hum}%</div>
              </div>
            </div>
            <div className="clima-metric-item">
              <span>💨</span>
              <div>
                <div className="clima-metric-lbl">Viento</div>
                <div className="clima-metric-val">{viento} km/h NE</div>
              </div>
            </div>
            <div className="clima-metric-item" style={{ gridColumn: '2' }}>
              <span>⏱️</span>
              <div>
                <div className="clima-metric-lbl">Presión</div>
                <div className="clima-metric-val">{presion} hPa</div>
              </div>
            </div>
          </div>
        </div>

        {/* Pronóstico 5 días */}
        <div className="f-card f-pronostico">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div className="farmer-section-title">Pronóstico basado en histórico (Próximos 2 días)</div>
            <span style={{ fontSize: '0.8rem', color: '#3b82f6', cursor: 'pointer', fontWeight: 600 }}>Ver más detalles &gt;</span>
          </div>
          <div className="forecast-grid">
            {forecastList.map((d, i) => (
              <div key={i} className="forecast-col">
                <div className="forecast-day">{d.day}</div>
                <div className="forecast-icon">{d.icon}</div>
                <div className="forecast-temps">{d.max}° <span style={{ color: '#64748b' }}>/ {d.min}°</span></div>
                <div className="forecast-rain">💧 {d.rain}%</div>
              </div>
            ))}
          </div>
        </div>

        {/* Acumulado Lluvia info box */}
        <div className="f-card">
          <div className="farmer-section-title">Acumulado Lluvia (Últimas 48h)</div>
          <div style={{ fontSize: '2.5rem', fontWeight: 800, color: '#3b82f6', marginTop: '16px' }}>
            {acumulado} mm
          </div>
          <div style={{ color: '#64748b', fontSize: '0.9rem', marginTop: '8px' }}>
            Calculado en base a los registros de la estación para evaluar la humedad del suelo.
          </div>
        </div>

        {/* Humedad Relativa Gauge */}
        <div className="f-card f-humedad">
          <h3 className="f-card-title" style={{ justifyContent: 'center' }}>🌱 Humedad Relativa</h3>
          <div style={{ position: 'relative', width: '150px', height: '75px', overflow: 'hidden', margin: '20px auto 10px auto' }}>
            <div style={{ width: '150px', height: '150px', borderRadius: '50%', background: 'conic-gradient(#22c55e 0deg, #22c55e 180deg, #e2e8f0 180deg)', transform: 'rotate(-90deg)' }}></div>
            <div style={{ position: 'absolute', top: '15px', left: '15px', width: '120px', height: '120px', background: 'white', borderRadius: '50%' }}></div>
            <div style={{ position: 'absolute', bottom: '0', left: '0', width: '100%', textAlign: 'center', fontSize: '2rem', fontWeight: 800, color: '#166534' }}>
              {hum}%
            </div>
          </div>
          <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '16px' }}>Humedad adecuada</div>
          <div style={{ fontSize: '0.8rem', color: '#64748b', textAlign: 'left', lineHeight: 1.4 }}>
            Buen nivel de humedad en el suelo. Condiciones favorables para el desarrollo de raíces y nutrientes.
          </div>
        </div>

        {/* Recomendación para hoy */}
        <div className="f-card f-recomendacion">
          <h3 className="f-card-title">🌱 Recomendación para hoy</h3>
          
          <div style={{ background: '#fef08a', padding: '12px', borderRadius: '8px', border: '1px solid #eab308', marginBottom: '12px' }}>
            <div style={{ fontWeight: 800, color: '#854d0e', fontSize: '0.9rem' }}>⭐ Cultivo Recomendado:</div>
            <div style={{ color: '#713f12', fontSize: '0.85rem' }}>Dado que te encuentras en esta estación, te sugerimos sembrar <strong>{crops.length > 0 ? crops[0].name : 'Hortalizas'}</strong> hoy mismo.</div>
          </div>
          
          <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '12px' }}>Actividades recomendadas:</div>
          <div className="rec-list">
            {station.decisiones_agricolas?.sembrar?.estado === 'OPTIMO' && <div className="rec-item"><span style={{ color: '#22c55e' }}>✔️</span> Sembrar ({station.decisiones_agricolas.sembrar.mensaje})</div>}
            {station.decisiones_agricolas?.fumigar?.estado === 'OPTIMO' && <div className="rec-item"><span style={{ color: '#22c55e' }}>✔️</span> Fumigar ({station.decisiones_agricolas.fumigar.mensaje})</div>}
            {station.decisiones_agricolas?.cosechar?.estado === 'OPTIMO' && <div className="rec-item"><span style={{ color: '#22c55e' }}>✔️</span> Cosechar ({station.decisiones_agricolas.cosechar.mensaje})</div>}
            {/* Si no hay óptimas, mostrar las de precaución con otro icono */}
            {station.decisiones_agricolas?.sembrar?.estado === 'PRECAUCION' && <div className="rec-item"><span style={{ color: '#eab308' }}>⚠️</span> Precaución al sembrar</div>}
          </div>
          
          {station.riego && (
            <div style={{ display: 'flex', gap: '12px', background: station.riego.regar ? '#e0f2fe' : '#dcfce7', padding: '12px', borderRadius: '8px', color: station.riego.regar ? '#0369a1' : '#166534', marginTop: 'auto' }}>
              <span style={{ fontSize: '1.5rem' }}>{station.riego.emoji}</span>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{station.riego.regar ? 'Necesita Riego' : 'Suelo húmedo'}</div>
                <div style={{ fontSize: '0.8rem' }}>{station.riego.mensaje}</div>
              </div>
            </div>
          )}
        </div>

        {/* Alertas */}
        <div className="f-card f-alertas">
          <h3 className="f-card-title" style={{ color: '#dc2626' }}>⚠️ Alertas activas</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '12px' }}>
            {station.alerta_activa ? (
              <div style={{ display: 'flex', gap: '12px' }}>
                <span style={{ fontSize: '1.5rem' }}>🌧️</span>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>Condiciones severas</div>
                  <div style={{ fontSize: '0.8rem', color: '#1e293b', marginTop: '4px' }}>Alerta climática detectada. Evita labores críticas.</div>
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', gap: '12px' }}>
                <span style={{ fontSize: '1.5rem' }}>🌧️</span>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>Lluvias fuertes</div>
                  <div style={{ fontSize: '0.8rem', color: '#1e293b', marginTop: '4px' }}>Domingo 26 de mayo<br/>Probabilidad alta de lluvias fuertes. Asegura tu cosecha.</div>
                </div>
              </div>
            )}
            
            <div style={{ display: 'flex', gap: '12px' }}>
              <span style={{ fontSize: '1.5rem' }}>💨</span>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>Vientos fuertes</div>
                <div style={{ fontSize: '0.8rem', color: '#1e293b', marginTop: '4px' }}>Lunes 27 de mayo<br/>Ráfagas de hasta 35 km/h. Asegura estructuras.</div>
              </div>
            </div>
          </div>
          <div style={{ marginTop: 'auto', fontSize: '0.85rem', color: '#dc2626', fontWeight: 600, cursor: 'pointer', textAlign: 'center' }}>
            Ver todas las alertas &gt;
          </div>
        </div>

        {/* Mis Cultivos */}
        <div className="f-card f-cultivos">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 className="f-card-title" style={{ margin: 0 }}>Mis cultivos</h3>
          </div>
          <div className="cultivos-grid">
            {crops.slice(0, 5).map((c, i) => (
              <div key={i} className="cultivo-card">
                <span style={{ fontSize: '2rem' }}>{c.icon}</span>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{c.name}</div>
                  <div style={{ fontSize: '0.75rem', color: '#166534', fontWeight: 600 }}>Crecimiento Óptimo</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Horas de Sol */}
        <div className="f-card f-sol">
          <h3 className="f-card-title">☀️ Horas de sol al día</h3>
          <div className="sun-times">
            <div className="sun-item">
              <span className="sun-lbl">Salida del sol</span>
              <span className="sun-time">6:05 a. m.</span>
            </div>
            <div className="sun-item">
              <span className="sun-lbl">Puesta del sol</span>
              <span className="sun-time">6:18 p. m.</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}
