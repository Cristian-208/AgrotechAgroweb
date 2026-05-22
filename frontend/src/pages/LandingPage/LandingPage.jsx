import React from 'react'
import { useRole } from '../../context/RoleContext'
import styles from './LandingPage.module.css'
import farmerImg from '../../assets/farmer_card.png'
import professionalImg from '../../assets/professional_card.png'

export default function LandingPage() {
  const { setRole } = useRole()

  return (
    <div className={styles.landingContainer}>
      <header className={styles.header}>
        <div className={styles.logoContainer}>
          <span className={styles.logoIcon}>🌱⛅</span>
          <div className={styles.logoText}>
            <h1>AgroClima</h1>
            <p>Información que siembra decisiones</p>
          </div>
        </div>
      </header>

      <main className={styles.mainContent}>
        <div className={styles.titles}>
          <h2>¡Bienvenido!</h2>
          <p>Elige el área que mejor se adapta a ti</p>
        </div>

        <div className={styles.cardsWrapper}>
          {/* Tarjeta Agricultor */}
          <div className={`${styles.card} ${styles.cardFarmer}`}>
            <div className={styles.cardHeader}>
              <span className={styles.cardIcon}>🌱</span>
              <h3>Soy agricultor</h3>
            </div>
            <div className={styles.imageContainer}>
              <img src={farmerImg} alt="Agricultor" />
            </div>
            <ul className={styles.featureList}>
              <li>
                <span className={styles.listIcon}>🌧️</span> Pronóstico fácil de entender
              </li>
              <li>
                <span className={styles.listIcon}>🌱</span> Recomendaciones para tu cultivo
              </li>
              <li>
                <span className={styles.listIcon}>🔔</span> Alertas importantes
              </li>
            </ul>
            <button 
              className={`${styles.selectBtn} ${styles.btnFarmer}`}
              onClick={() => {
                setRole('agricultor');
                window.location.href = '/agricultor';
              }}
            >
              Ir al área del agricultor →
            </button>
          </div>

          <div className={styles.divider}>
            <span className={styles.dividerCircle}>O</span>
          </div>

          {/* Tarjeta Profesional */}
          <div className={`${styles.card} ${styles.cardPro}`}>
            <div className={styles.cardHeader}>
              <span className={styles.cardIconPro}>👤</span>
              <h3 style={{ color: '#1d4ed8' }}>Soy profesional</h3>
            </div>
            <div className={styles.imageContainer}>
              <img src={professionalImg} alt="Profesional" />
            </div>
            <ul className={styles.featureList}>
              <li>
                <span className={styles.listIconPro}>📊</span> Datos meteorológicos detallados
              </li>
              <li>
                <span className={styles.listIconPro}>📈</span> Herramientas de análisis avanzadas
              </li>
              <li>
                <span className={styles.listIconPro}>📥</span> Reportes y descargas
              </li>
            </ul>
            <button 
              className={`${styles.selectBtn} ${styles.btnPro}`}
              onClick={() => {
                setRole('profesional');
                window.location.href = '/investigador';
              }}
            >
              Ir al área profesional →
            </button>
          </div>
        </div>
      </main>
    </div>
  )
}
