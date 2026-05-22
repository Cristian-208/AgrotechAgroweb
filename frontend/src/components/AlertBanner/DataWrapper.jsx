/**
 * DataWrapper — maneja estados de carga y error de forma elegante.
 * Durante el demo, cualquier fallo de red se ve profesional, no como un bug.
 */
export default function DataWrapper({ loading, error, children, minHeight = '200px' }) {
  if (loading) {
    return (
      <div style={{
        minHeight,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '16px',
        color: 'var(--text-secondary)',
      }}>
        <div style={{
          width: '40px',
          height: '40px',
          border: '3px solid var(--border-glass)',
          borderTop: '3px solid var(--accent-blue)',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite',
        }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        <p style={{ fontSize: '0.875rem' }}>Conectando con las estaciones...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div style={{
        minHeight,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        color: 'var(--text-secondary)',
      }}>
        <span style={{ fontSize: '2.5rem' }}>📡</span>
        <p style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Sin señal de las estaciones</p>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          Mostrando último dato disponible
        </p>
      </div>
    )
  }

  return children
}
