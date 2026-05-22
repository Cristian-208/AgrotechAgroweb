/**
 * stations.js — Constantes de las 6 estaciones de la red UPEC.
 *
 * IMPORTANTE: Las coordenadas GPS están hardcodeadas aquí.
 * El mapa NUNCA falla independientemente de la BD.
 * Si la BD tiene coordenadas → se usan las reales.
 * Si no → estas son el fallback garantizado.
 *
 * sanitizeReading() filtra valores de sensores averiados antes
 * de renderizar — evita mostrar 999.9°C en la UI.
 */

export const STATIONS = [
  {
    id: 1,
    name: 'Tulcán',
    shortName: 'TUL',
    lat: 0.8112,
    lon: -77.7185,
    alt: 2960,
    province: 'Carchi',
    region: 'Sierra Norte',
    description: 'Capital provincial. Zona de alta montaña.',
    riskProfile: ['helada', 'viento'],
    color: '#6366f1',
    governance: 'public',
  },
  {
    id: 2,
    name: 'Huaca',
    shortName: 'HUA',
    lat: 0.6348,
    lon: -77.7387,
    alt: 2950,
    province: 'Carchi',
    region: 'Sierra Norte',
    description: 'Zona agrícola. Cultivos de papa y cereales.',
    riskProfile: ['helada', 'lluvia'],
    color: '#8b5cf6',
    governance: 'public',
  },
  {
    id: 3,
    name: 'Santa Martha de Cuba',
    shortName: 'SMC',
    lat: 0.8012,
    lon: -77.8756,
    alt: 1900,
    province: 'Carchi',
    region: 'Zona de transición',
    description: 'Ganadería. Transición climática subtropical.',
    riskProfile: ['lluvia'],
    color: '#06b6d4',
    governance: 'public',
  },
  {
    id: 4,
    name: 'Mira',
    shortName: 'MIR',
    lat: 0.5961,
    lon: -77.9575,
    alt: 2400,
    province: 'Carchi',
    region: 'Valle del Chota',
    description: 'Cultivos tropicales. Caña de azúcar.',
    riskProfile: ['sequia', 'calor'],
    color: '#10b981',
    governance: 'public',
  },
  {
    id: 5,
    name: 'La Concepción',
    shortName: 'CON',
    lat: 0.4931,
    lon: -78.0503,
    alt: 1460,
    province: 'Carchi',
    region: 'Zona subtropical',
    description: 'Frutales tropicales. Zona más cálida del Carchi.',
    riskProfile: ['calor', 'sequia'],
    color: '#f59e0b',
    governance: 'public',
  },
  {
    id: 6,
    name: 'Cayambe',
    shortName: 'CAY',
    lat: 0.0456,
    lon: -78.1394,
    alt: 2800,
    province: 'Pichincha',
    region: 'Sierra Norte',
    description: 'Floricultura intensiva. Zona del volcán Cayambe.',
    riskProfile: ['helada', 'viento'],
    color: '#ef4444',
    // governance: 'institutional' — UPEC decide si publicar datos de Cayambe
    governance: 'institutional',
  },
];

/**
 * Configuración de variables meteorológicas.
 * min/max definen los rangos físicos válidos para sanitización.
 * Un valor fuera de rango → sensor averiado → mostrar "Sin datos".
 */
export const VARIABLE_CONFIG = {
  temperatura: {
    label: 'Temperatura',
    unit: '°C',
    icon: '🌡️',
    min: -10,
    max: 45,
  },
  humedad: {
    label: 'Humedad Relativa',
    unit: '%',
    icon: '💧',
    min: 0,
    max: 100,
  },
  lluvia: {
    label: 'Lluvia',
    unit: 'mm',
    icon: '🌧️',
    min: 0,
    max: 150,
    dbTag: 'Lluvia',
  },
  velocidad_viento: {
    label: 'Vel. Viento',
    unit: 'm/s',
    icon: '💨',
    min: 0,
    max: 35,
  },
  direccion_viento: {
    label: 'Dir. Viento',
    unit: '°',
    icon: '🧭',
    min: 0,
    max: 360,
  },
  radiacion_solar: {
    label: 'Radiación Solar',
    unit: 'W/m²',
    icon: '☀️',
    min: 0,
    max: 1300,
  },
  presion: {
    label: 'Presión Atm.',
    unit: 'hPa',
    icon: '📊',
    min: 800,
    max: 1050,
    available: false,
    unavailableReason: 'No hay sensor de presión en la BD YDOC (Insights)',
  },
};

/** Variables visibles en la UI (excluye sensores no instalados en BD). */
export const DISPLAY_VARIABLES = Object.entries(VARIABLE_CONFIG)
  .filter(([, cfg]) => cfg.available !== false)
  .map(([key]) => key);

/**
 * Sanitiza un valor antes de mostrarlo en la UI.
 * Descarta lecturas de sensores averiados (fuera de rango físico).
 * Retorna null → el componente muestra "Sin datos" o "—".
 *
 * @param {string} variable - Clave de VARIABLE_CONFIG
 * @param {*} value - Valor a sanitizar
 * @returns {number|null}
 */
export const sanitizeReading = (variable, value) => {
  if (value === null || value === undefined) {
    return null;
  }
  if (value === 0 || value === '0') {
    return 0;
  }
  if (isNaN(Number(value))) {
    return null;
  }
  const config = VARIABLE_CONFIG[variable];
  if (!config) return Number(value);
  const num = Number(value);
  if (num < config.min || num > config.max) {
    console.warn(`[sanitize] Valor anómalo descartado: ${variable} = ${value}`);
    return null;
  }
  return num;
};
