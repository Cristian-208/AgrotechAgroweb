import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAllStations, useActiveAlerts } from '../../hooks/useWeatherData'
import { useRole } from '../../context/RoleContext'
import DataSourceBadge from '../DataSourceBadge/DataSourceBadge'
import styles from './Layout.module.css'

export default function Layout() {
  const { data, dataSource, lastUpdated } = useAllStations()
  const { data: alertsData } = useActiveAlerts()
  const { role, setRole } = useRole()
  const totalAlertas = alertsData?.total ?? 0

  return (
    <div className="layout">
      {/* ── HEADER ─────────────────────────────────────── */}
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <span className={styles.logo}>⛅ UPEC Weather</span>
          <span className={styles.subtitle}>Red Meteorológica del Carchi</span>
        </div>
        <div className={styles.headerRight}>
          {totalAlertas > 0 && (
            <span className="badge badge-critical alert-pulse">
              🚨 {totalAlertas} alerta{totalAlertas > 1 ? 's' : ''} activa{totalAlertas > 1 ? 's' : ''}
            </span>
          )}
          <DataSourceBadge source={dataSource} lastUpdated={lastUpdated} />
          
          <button 
            onClick={() => setRole(null)}
            style={{ marginLeft: '12px', padding: '6px 12px', background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.3)', borderRadius: '8px', color: 'white', cursor: 'pointer', fontSize: '0.85rem' }}
          >
            🔄 Cambiar Perfil
          </button>
        </div>
      </header>

      {/* ── SIDEBAR ────────────────────────────────────── */}
      <aside className={styles.sidebar}>
        <nav className={styles.nav}>
          <NavLink to="/" end className={({ isActive }) => `${styles.navItem} ${isActive ? styles.active : ''}`}>
            <span className={styles.navIcon}>🗺️</span>
            <span>Dashboard</span>
          </NavLink>
          
          {role === 'agricultor' && (
            <NavLink to="/agricultor" className={({ isActive }) => `${styles.navItem} ${isActive ? styles.active : ''}`}>
              <span className={styles.navIcon}>🌾</span>
              <span>Modo Agricultor</span>
            </NavLink>
          )}

          {role === 'profesional' && (
            <>
              <NavLink to="/investigador" className={({ isActive }) => `${styles.navItem} ${isActive ? styles.active : ''}`}>
                <span className={styles.navIcon}>🔬</span>
                <span>Investigador</span>
              </NavLink>
            </>
          )}
        </nav>
      </aside>

      {/* ── MAIN CONTENT ───────────────────────────────── */}
      <main className="layout-main">
        <Outlet />
      </main>
    </div>
  )
}