import React, { useEffect, useState } from 'react'
import { useAllStations } from '../hooks/useWeatherData'
import WeatherMap from '../components/Map/WeatherMap'
import DataWrapper from '../components/AlertBanner/DataWrapper'

const ASSISTANT_ZONES = {
  'Tulcán': { zona: 'Zona fría andina húmeda', cultivo: 'Papa' },
  'Huaca': { zona: 'Zona fría andina húmeda', cultivo: 'Cebada' },
  'Santa Martha de Cuba': { zona: 'Zona fría andina húmeda', cultivo: 'Trigo' },
  'Cuba': { zona: 'Zona fría andina húmeda', cultivo: 'Trigo' },
  'Mira': { zona: 'Zona cálida seca interandina', cultivo: 'Caña de azúcar' },
  'La Concepción': { zona: 'Zona cálida seca interandina', cultivo: 'Aguacate' },
  'Concepcion': { zona: 'Zona cálida seca interandina', cultivo: 'Aguacate' },
  'Cayambe': { zona: 'Zona fría andina', cultivo: 'Flores (rosas)' },
}

function getAssistantInfo(stationName) {
  for (let key in ASSISTANT_ZONES) {
    if (stationName.includes(key)) return ASSISTANT_ZONES[key]
  }
  return { zona: 'Zona de cultivo general', cultivo: 'Hortalizas' }
}

function VirtualAssistant({ stations }) {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (!stations || stations.length === 0) return
    const interval = setInterval(() => {
      setIndex(prev => (prev + 1) % stations.length)
    }, 8000)
    return () => clearInterval(interval)
  }, [stations])

  if (!stations || stations.length === 0) return null

  const station = stations[index]
  const info = getAssistantInfo(station.station_name)

  return (
    <div style={{
      position: 'absolute', bottom: '20px', left: '20px', zIndex: 1000, 
      display: 'flex', alignItems: 'flex-end', gap: '16px',
      pointerEvents: 'none', maxWidth: 'calc(100% - 40px)', flexWrap: 'wrap'
    }}>
      {/* Muñequito */}
      <div style={{
        width: '90px', height: '90px', minWidth: '90px', minHeight: '90px', flexShrink: 0,
        background: '#f8fafc', borderRadius: '50%',
        display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '3rem',
        boxShadow: '0 8px 25px rgba(0,0,0,0.3)', border: '4px solid #16a34a',
        pointerEvents: 'auto', zIndex: 2
      }}>
        🧑‍🌾
      </div>
      
      {/* Burbuja de chat */}
      <div style={{
        background: 'rgba(255, 255, 255, 0.95)', padding: '16px 20px', borderRadius: '20px 20px 20px 0',
        boxShadow: '0 8px 25px rgba(0,0,0,0.2)', maxWidth: '350px',
        position: 'relative', borderLeft: '5px solid #16a34a',
        backdropFilter: 'blur(10px)', pointerEvents: 'auto', zIndex: 1
      }}>
        <div style={{ fontWeight: 800, color: '#166534', marginBottom: '8px', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
           AgroClima Bot
        </div>
        <div style={{ fontSize: '0.95rem', color: '#1e293b', lineHeight: 1.5 }}>
           📍 Esta es la <strong>Estación {station.station_name}</strong>. <br/>
           Dado que estamos en una <strong>{info.zona}</strong>, hoy como recomendación estrella te sugiero sembrar <strong>{info.cultivo}</strong>.
        </div>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { data, loading, error } = useAllStations()
  const stations = data?.stations ?? []

  return (
    <div style={{ 
      display: 'flex', flexDirection: 'column', height: '100%', 
      borderRadius: '24px', overflow: 'hidden', position: 'relative',
      boxShadow: '0 10px 30px rgba(0,0,0,0.1)'
    }}>
      {/* Mapa interactivo a pantalla completa dentro del panel principal */}
      <div style={{ flex: 1, position: 'relative', height: '100%' }}>
        <DataWrapper loading={loading && !data} error={error && !data} minHeight="100%">
          <WeatherMap stations={stations} fullScreen={true} />
          <VirtualAssistant stations={stations} />
        </DataWrapper>
      </div>
    </div>
  )
}
