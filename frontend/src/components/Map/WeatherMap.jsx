import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet'
import { useNavigate } from 'react-router-dom'
import { STATIONS, sanitizeReading } from '../../constants/stations'
import 'leaflet/dist/leaflet.css'

const ALERT_COLORS = {
  CRITICO:  '#dc2626',
  ALTO:     '#ea580c',
  MODERADO: '#d97706',
  BAJO:     '#34d399',
}

export default function WeatherMap({ stations, fullScreen = false }) {
  const navigate = useNavigate()

  // Mapa centrado en el Carchi
  const center = [0.45, -77.85]

  return (
    <div style={{ height: fullScreen ? '100%' : '100%', minHeight: fullScreen ? '100%' : '65vh', borderRadius: fullScreen ? '24px' : 'var(--r-lg)', overflow: 'hidden', border: fullScreen ? 'none' : '1px solid var(--border-glass)' }}>
      <MapContainer
        center={center}
        zoom={9}
        style={{ height: fullScreen ? '100%' : '65vh', width: '100%' }}
        zoomControl={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.google.com/maps">Google Maps</a>'
          url="https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}"
        />

        {STATIONS.map((station) => {
          // Buscar datos en tiempo real de la estación
          const liveData = stations?.find((s) => s.station_id === station.id)
          const riesgo   = liveData?.riesgo_helada?.nivel ?? 'BAJO'
          const color    = ALERT_COLORS[riesgo] ?? '#34d399'
          const temp     = sanitizeReading('temperatura', liveData?.temperatura)
          const hasAlert = liveData?.alerta_activa

          return (
            <CircleMarker
              key={station.id}
              center={[station.lat, station.lon]}
              radius={hasAlert ? 14 : 10}
              pathOptions={{
                color:     color,
                fillColor: color,
                fillOpacity: 0.75,
                weight: hasAlert ? 3 : 2,
              }}
            >
              <Popup>
                <div style={{ minWidth: '180px', fontFamily: 'Inter, sans-serif' }}>
                  <strong style={{ fontSize: '1rem' }}>{station.name}</strong>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', margin: '2px 0 8px' }}>
                    {station.province} · {station.alt} m s.n.m.
                  </p>

                  {liveData ? (
                    <>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', marginBottom: '10px' }}>
                        <div><strong>{temp !== null ? `${temp}°C` : '—'}</strong><br /><small>Temperatura</small></div>
                        <div><strong>{liveData.humedad ?? '—'}%</strong><br /><small>Humedad</small></div>
                        <div><strong>{liveData.lluvia != null ? `${liveData.lluvia} mm` : '—'}</strong><br /><small>Lluvia</small></div>
                        <div><strong>{liveData.velocidad_viento ?? '—'} m/s</strong><br /><small>Viento</small></div>
                      </div>

                      {liveData.alertas?.length > 0 && (
                        <div style={{ marginBottom: '8px' }}>
                          {liveData.alertas.map((a, i) => (
                            <div key={i} style={{ fontSize: '0.78rem', color: a.color, fontWeight: 600 }}>
                              {a.icono} {a.titulo}
                            </div>
                          ))}
                        </div>
                      )}

                      <button
                        onClick={() => navigate(`/estacion/${station.id}`)}
                        className="btn btn-primary"
                        style={{ width: '100%', justifyContent: 'center', padding: '6px 12px', fontSize: '0.8rem' }}
                      >
                        Ver detalle →
                      </button>
                    </>
                  ) : (
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Cargando datos...</p>
                  )}
                </div>
              </Popup>
            </CircleMarker>
          )
        })}
      </MapContainer>
    </div>
  )
}
