import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStationHistory, useStation, useAllStations } from '../hooks/useWeatherData'
import { STATIONS, VARIABLE_CONFIG, DISPLAY_VARIABLES, sanitizeReading } from '../constants/stations'
import { generateForecastFromHistory } from '../utils/forecastCalculator'
import { TemperatureChart } from '../components/Charts/TimeSeriesChart'
import { 
  SingleTemperatureChart, SingleWindSpeedChart, SingleHumidityChart, 
  SingleSolarRadiationChart, SingleDewPointChart, WindDirectionScatterChart, SingleRainChart 
} from '../components/Charts/IndividualCharts'
import DataWrapper from '../components/AlertBanner/DataWrapper'
import OmbrothermicDiagram from '../components/Charts/OmbrothermicDiagram'

const API_BASE = import.meta.env.VITE_API_URL ?? ''

export default function ResearcherMode() {
  const [stationId, setStationId] = useState(1)
  const [hours, setHours] = useState(168) 
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const navigate = useNavigate()
  
  const { data: currentData, loading: loadingCurrent } = useStation(stationId)
  const { data: historyData, loading: loadingHistory, error: historyError } = useStationHistory(stationId, hours)
  const { data: allStationsData, loading: loadingAll } = useAllStations()
  
  const selectedStation = STATIONS.find(s => s.id === stationId)
  const forecastList = generateForecastFromHistory(historyData)
  const allStations = allStationsData?.stations || []

  // Calcular extremos históricos si los datos están disponibles
  let maxTemp = null, minTemp = null, maxHum = null, minHum = null;
  if (historyData && historyData.length > 0) {
    maxTemp = historyData.reduce((prev, current) => (prev.temperatura > current.temperatura) ? prev : current);
    minTemp = historyData.reduce((prev, current) => (prev.temperatura < current.temperatura) ? prev : current);
    maxHum = historyData.reduce((prev, current) => (prev.humedad > current.humedad) ? prev : current);
    minHum = historyData.reduce((prev, current) => (prev.humedad < current.humedad) ? prev : current);
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', paddingBottom: '40px', background: '#f8fafc', minHeight: '100vh', borderRadius: '12px' }}>
      
      {/* CABECERA TOP BAR */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', background: 'white', padding: '16px 24px', borderRadius: '12px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ background: '#e0f2fe', width: '40px', height: '40px', borderRadius: '8px', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '1.2rem', color: '#0284c7' }}>
            📍
          </div>
          <div>
            <div style={{ position: 'relative', minWidth: '300px' }}>
              <div 
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                style={{
                  fontSize: '1.15rem', fontWeight: 800, color: '#0f172a', border: '1px solid #cbd5e1', 
                  background: '#f8fafc', cursor: 'pointer', padding: '10px 40px 10px 16px', borderRadius: '8px',
                  boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.02)', transition: 'all 0.3s ease',
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                }}
              >
                {selectedStation?.name}, {selectedStation?.province}
                <span style={{ transform: isDropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.3s ease', fontSize: '0.9rem', color: '#64748b' }}>▼</span>
              </div>
              
              <div style={{
                position: 'absolute', top: '100%', left: 0, right: 0, marginTop: '8px',
                background: 'white', borderRadius: '8px', boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
                border: '1px solid #e2e8f0', overflow: 'hidden', zIndex: 50,
                opacity: isDropdownOpen ? 1 : 0, transform: isDropdownOpen ? 'translateY(0)' : 'translateY(-10px)',
                pointerEvents: isDropdownOpen ? 'auto' : 'none', transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
              }}>
                {STATIONS.map((s) => (
                  <div 
                    key={s.id} 
                    onClick={() => { setStationId(s.id); setIsDropdownOpen(false); }}
                    style={{
                      padding: '12px 16px', cursor: 'pointer', fontSize: '1.05rem', fontWeight: 600, color: '#334155',
                      borderBottom: '1px solid #f1f5f9', background: stationId === s.id ? '#f0f9ff' : 'white',
                      transition: 'background 0.2s'
                    }}
                    onMouseEnter={(e) => { if (stationId !== s.id) e.target.style.background = '#f8fafc' }}
                    onMouseLeave={(e) => { if (stationId !== s.id) e.target.style.background = 'white' }}
                  >
                    {s.name} <span style={{ fontSize: '0.85rem', color: '#94a3b8', fontWeight: 400 }}>· {s.province}</span>
                  </div>
                ))}
              </div>
            </div>
            <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '6px', marginLeft: '4px', fontWeight: 500 }}>
              Lat {selectedStation?.lat}° N, Lon {selectedStation?.lon}° O &nbsp;|&nbsp; Elevación: {selectedStation?.alt} msnm
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <select
            value={hours}
            onChange={(e) => setHours(Number(e.target.value))}
            style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.85rem', color: '#334155', background: 'white', cursor: 'pointer' }}
          >
            <option value={24}>Últimas 24 horas</option>
            <option value={48}>Últimas 48 horas</option>
            <option value={72}>Últimas 72 horas</option>
            <option value={168}>Última semana</option>
          </select>
          <a
            href={`${API_BASE}/api/stations/${stationId}/history/export?hours=${hours}`}
            className="btn"
            download
            style={{ textDecoration: 'none', background: '#0f172a', color: 'white', fontSize: '0.85rem', padding: '8px 16px', borderRadius: '6px' }}
          >
            ⬇️ Exportar datos
          </a>
        </div>
      </div>

      <DataWrapper loading={loadingCurrent} minHeight="100px">
        {currentData && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
            
            {/* CONDICIONES ACTUALES */}
            <div style={{ background: 'white', padding: '24px', borderRadius: '12px', boxShadow: '0 2px 10px rgba(0,0,0,0.03)' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a', marginBottom: '4px' }}>Condiciones en vivo</h3>
              <div style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '20px' }}>Última actualización BD: {new Date(currentData.timestamp).toLocaleString('es-EC')}</div>
              
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '12px' }}>
                {DISPLAY_VARIABLES.map((key) => {
                  const cfg = VARIABLE_CONFIG[key]
                  const disponible = key !== 'lluvia' || currentData.lluvia_disponible !== false
                  const val = disponible ? sanitizeReading(key, currentData[key]) : null
                  return (
                    <div key={key} style={{ padding: '16px 12px', textAlign: 'center', background: '#f8fafc', borderRadius: '12px', border: '1px solid #f1f5f9', boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.01)' }}>
                      <div style={{ fontSize: '1.8rem', marginBottom: '8px' }}>{cfg.icon}</div>
                      <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0284c7', fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.5px' }}>
                        {val !== null ? `${val} ${cfg.unit}` : '—'}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: '#475569', marginTop: '4px', fontWeight: 500 }}>{cfg.label}</div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* COLUMNA DERECHA: PRONÓSTICO Y GRÁFICO HISTÓRICO */}
            <div style={{ gridColumn: 'span 2', display: 'flex', flexDirection: 'column', gap: '20px' }}>
              
              {/* PRONÓSTICO 2 DÍAS */}
              <div style={{ background: 'white', padding: '24px', borderRadius: '12px', boxShadow: '0 2px 10px rgba(0,0,0,0.03)' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a', marginBottom: '20px' }}>Pronóstico estadístico (2 días)</h3>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
                  {forecastList.map((d, i) => (
                    <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, borderRight: i < forecastList.length -1 ? '1px solid #f1f5f9' : 'none' }}>
                      <div style={{ fontSize: '0.9rem', fontWeight: 600, color: '#334155' }}>{d.day}</div>
                      <div style={{ fontSize: '2rem', margin: '8px 0' }}>{d.icon}</div>
                      <div style={{ fontSize: '0.9rem', fontWeight: 700 }}>
                        <span style={{ color: '#ef4444' }}>{d.max}°</span> <span style={{ color: '#64748b', fontWeight: 400 }}>/ {d.min}°</span>
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#0284c7', marginTop: '8px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        💧 {d.rain}%
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* GRÁFICA HISTÓRICA DE TEMPERATURA */}
              <div style={{ background: 'white', padding: '24px', borderRadius: '12px', boxShadow: '0 2px 10px rgba(0,0,0,0.03)', flex: 1, minHeight: '320px', display: 'flex', flexDirection: 'column' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a', marginBottom: '16px' }}>Evolución histórica de temperatura (°C) por hora</h3>
                <div style={{ flex: 1, width: '100%', minHeight: '250px' }}>
                  {historyData ? (
                    <TemperatureChart data={historyData} />
                  ) : (
                    <div style={{ display: 'flex', height: '100%', justifyContent: 'center', alignItems: 'center', color: '#94a3b8', fontSize: '0.9rem' }}>
                      Cargando histórico de la base de datos...
                    </div>
                  )}
                </div>
              </div>

            </div>

          </div>
        )}
      </DataWrapper>

      {/* ANÁLISIS DE VARIABLES */}
      <DataWrapper loading={loadingHistory && !historyData} error={historyError && !historyData} minHeight="300px">
        {historyData && (
          <div style={{ background: 'white', padding: '24px', borderRadius: '12px', boxShadow: '0 2px 10px rgba(0,0,0,0.03)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a', margin: 0 }}>Análisis por variables y correlaciones</h3>
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '24px' }}>
              
              {/* 1. Temperatura */}
              <div>
                <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#475569', marginBottom: '8px' }}>Temperatura (°C)</div>
                <div style={{ height: '250px', border: '1px solid #f1f5f9', borderRadius: '8px', padding: '8px' }}>
                  <SingleTemperatureChart data={historyData} />
                </div>
              </div>

              {/* 2. Velocidad del Viento */}
              <div>
                <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#475569', marginBottom: '8px' }}>Velocidad del Viento (m/s)</div>
                <div style={{ height: '250px', border: '1px solid #f1f5f9', borderRadius: '8px', padding: '8px' }}>
                  <SingleWindSpeedChart data={historyData} />
                </div>
              </div>

              {/* 3. Humedad Relativa */}
              <div>
                <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#475569', marginBottom: '8px' }}>Humedad Relativa (%)</div>
                <div style={{ height: '250px', border: '1px solid #f1f5f9', borderRadius: '8px', padding: '8px' }}>
                  <SingleHumidityChart data={historyData} />
                </div>
              </div>

              {/* 4. Radiación Solar */}
              <div>
                <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#475569', marginBottom: '8px' }}>Radiación Solar (W/m²)</div>
                <div style={{ height: '250px', border: '1px solid #f1f5f9', borderRadius: '8px', padding: '8px' }}>
                  <SingleSolarRadiationChart data={historyData} />
                </div>
              </div>

              {/* 5. Punto de Rocío */}
              <div>
                <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#475569', marginBottom: '8px' }}>Punto de Rocío (°C)</div>
                <div style={{ height: '250px', border: '1px solid #f1f5f9', borderRadius: '8px', padding: '8px' }}>
                  <SingleDewPointChart data={historyData} />
                </div>
              </div>



              {/* 7. Lluvia (Barras) */}
              <div>
                <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#475569', marginBottom: '8px' }}>Pluviometría / Lluvia (mm)</div>
                <div style={{ height: '250px', border: '1px solid #f1f5f9', borderRadius: '8px', padding: '8px' }}>
                  <SingleRainChart data={historyData} />
                </div>
              </div>

            </div>
          </div>
        )}
      </DataWrapper>

      {/* ÍNDICES, ALERTAS Y RECOMENDACIONES */}
      {currentData && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
          
          {/* Índices */}
          <div style={{ background: 'white', padding: '24px', borderRadius: '12px', boxShadow: '0 2px 10px rgba(0,0,0,0.03)' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a', marginBottom: '16px' }}>Índices agroclimáticos</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '12px', borderBottom: '1px solid #f1f5f9' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><span style={{ color: '#0284c7' }}>☁️</span> <span style={{ fontSize: '0.9rem', color: '#334155' }}>Evapotranspiración (ET₀)</span></div>
                <div style={{ fontWeight: 700, color: '#0ea5e9' }}>{currentData.et0_mmdia ?? '—'} <span style={{ fontSize: '0.75rem', fontWeight: 400 }}>mm/día</span></div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '12px', borderBottom: '1px solid #f1f5f9' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><span style={{ color: '#16a34a' }}>🌱</span> <span style={{ fontSize: '0.9rem', color: '#334155' }}>Punto de Rocío (Td)</span></div>
                <div style={{ fontWeight: 700, color: '#16a34a' }}>{currentData.punto_de_rocio ?? '—'} <span style={{ fontSize: '0.75rem', fontWeight: 400 }}>°C</span></div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '12px', borderBottom: '1px solid #f1f5f9' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><span style={{ color: '#eab308' }}>☀️</span> <span style={{ fontSize: '0.9rem', color: '#334155' }}>Horas de luz ef.</span></div>
                <div style={{ fontWeight: 700, color: '#eab308' }}>{currentData.horas_luz ?? '—'} <span style={{ fontSize: '0.75rem', fontWeight: 400 }}>h</span></div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><span style={{ color: '#ef4444' }}>⚠️</span> <span style={{ fontSize: '0.9rem', color: '#334155' }}>Riesgo de Helada</span></div>
                <div style={{ fontWeight: 700, color: currentData.riesgo_helada?.nivel === 'ALTO' || currentData.riesgo_helada?.nivel === 'CRITICO' ? '#ef4444' : '#10b981' }}>{currentData.riesgo_helada?.nivel}</div>
              </div>
            </div>
          </div>

          {/* Extremos Históricos */}
          {historyData && historyData.length > 0 && (
            <div style={{ background: 'white', padding: '24px', borderRadius: '12px', boxShadow: '0 2px 10px rgba(0,0,0,0.03)' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a', marginBottom: '16px' }}>Extremos históricos ({hours}h)</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                
                {/* Temp Máxima */}
                <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                  <div style={{ background: '#fef2f2', width: '36px', height: '36px', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', color: '#ef4444', flexShrink: 0 }}>🌡️</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem', color: '#0f172a' }}>Temperatura Máxima</div>
                      <div style={{ fontWeight: 800, color: '#ef4444' }}>{maxTemp.temperatura?.toFixed(1)} °C</div>
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Registrado el: {new Date(maxTemp.timestamp).toLocaleString('es-EC')}</div>
                  </div>
                </div>

                {/* Temp Mínima */}
                <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                  <div style={{ background: '#eff6ff', width: '36px', height: '36px', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', color: '#3b82f6', flexShrink: 0 }}>❄️</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem', color: '#0f172a' }}>Temperatura Mínima</div>
                      <div style={{ fontWeight: 800, color: '#3b82f6' }}>{minTemp.temperatura?.toFixed(1)} °C</div>
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Registrado el: {new Date(minTemp.timestamp).toLocaleString('es-EC')}</div>
                  </div>
                </div>

                {/* Humedad Máxima */}
                <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                  <div style={{ background: '#ecfdf5', width: '36px', height: '36px', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', color: '#10b981', flexShrink: 0 }}>💦</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem', color: '#0f172a' }}>Humedad Rel. Máxima</div>
                      <div style={{ fontWeight: 800, color: '#10b981' }}>{maxHum.humedad?.toFixed(1)} %</div>
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Registrado el: {new Date(maxHum.timestamp).toLocaleString('es-EC')}</div>
                  </div>
                </div>

                {/* Humedad Mínima */}
                <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                  <div style={{ background: '#fffbeb', width: '36px', height: '36px', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', color: '#d97706', flexShrink: 0 }}>🏜️</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem', color: '#0f172a' }}>Humedad Rel. Mínima</div>
                      <div style={{ fontWeight: 800, color: '#d97706' }}>{minHum.humedad?.toFixed(1)} %</div>
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Registrado el: {new Date(minHum.timestamp).toLocaleString('es-EC')}</div>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* Alertas */}
          {currentData.alerta_activa && currentData.alertas && currentData.alertas.length > 0 && (
            <div style={{ background: '#fef2f2', padding: '24px', borderRadius: '12px', border: '1px solid #fecaca', boxShadow: '0 2px 10px rgba(0,0,0,0.03)' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#991b1b', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '1.2rem' }}>⚠️</span> Alertas Previstas
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {currentData.alertas.map((a, i) => (
                  <div key={i} style={{ fontSize: '0.9rem', color: '#b91c1c', fontWeight: 500, background: 'white', padding: '12px', borderRadius: '6px', borderLeft: '4px solid #ef4444' }}>
                    {a.titulo}
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      )}
    </div>
  )
}
