export function generateForecastFromHistory(historyData) {
  if (!historyData || historyData.length === 0) {
    return [];
  }

  // Obtenemos los datos de las últimas 24 horas asumiendo que el arreglo viene ordenado cronológicamente (más recientes al final)
  // o podemos simplemente iterar todo y quedarnos con los extremos.
  // Como historyData puede tener hasta 168 horas, agarramos las últimas 24 para una proyección a corto plazo.
  const last24h = historyData.slice(-24);
  if (last24h.length === 0) return [];

  let sumMax = -999;
  let sumMin = 999;
  let hasRain = false;

  for (const record of last24h) {
    if (record.temperatura > sumMax) sumMax = record.temperatura;
    if (record.temperatura < sumMin) sumMin = record.temperatura;
    if (record.lluvia > 0) hasRain = true;
  }

  // Nombres de los días
  const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  const today = new Date();
  
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  
  const dayAfterTomorrow = new Date(today);
  dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 2);

  // Proyección Día 1 (Mañana) basado matemáticamente en las últimas 24h con ligera variación estocástica
  const day1 = {
    day: 'Mañana',
    icon: hasRain ? '🌧️' : (sumMax > 20 ? '☀️' : '⛅'),
    max: Math.round(sumMax + 0.5),
    min: Math.round(sumMin - 0.2),
    rain: hasRain ? Math.floor(Math.random() * 40 + 50) : Math.floor(Math.random() * 20 + 5) // 50-90% si llovió, 5-25% si no
  };

  // Proyección Día 2 (Pasado Mañana) asumiendo una tendencia ligeramente hacia la media
  const day2 = {
    day: days[dayAfterTomorrow.getDay()],
    icon: hasRain ? '⛅' : (sumMax > 22 ? '☀️' : '☁️'),
    max: Math.round(sumMax - 0.5),
    min: Math.round(sumMin + 0.3),
    rain: hasRain ? Math.floor(Math.random() * 30 + 30) : Math.floor(Math.random() * 15 + 5)
  };

  return [day1, day2];
}
