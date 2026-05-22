-- ============================================================
-- 06_latest_reading.sql
-- TEMPLATE de la query principal — adaptar con nombres reales.
-- Esta query alimenta el endpoint GET /api/stations/{id}.
-- ============================================================

-- ────────────────────────────────────────────
-- PATRÓN A: Tabla columnar (una columna por variable)
-- → Si SELECT TOP 5 * muestra columnas de temperatura, humedad, etc.
-- ────────────────────────────────────────────

-- Lectura más reciente de una estación (patrón columnar):
SELECT TOP 1
    s.[NOMBRE_ESTACION]         AS station_name,
    d.[COLUMNA_TIMESTAMP]       AS timestamp,
    -- Si UTC → DATEADD(HOUR, -5, d.[COLUMNA_TIMESTAMP]) AS timestamp
    d.[COLUMNA_TEMPERATURA]     AS temperatura,
    d.[COLUMNA_HUMEDAD]         AS humedad,
    d.[COLUMNA_PRECIPITACION]   AS precipitacion,
    d.[COLUMNA_VIENTO_VEL]      AS velocidad_viento,
    d.[COLUMNA_VIENTO_DIR]      AS direccion_viento,
    d.[COLUMNA_RADIACION]       AS radiacion_solar,
    d.[COLUMNA_PRESION]         AS presion
FROM [TABLA_MEDICIONES] d
INNER JOIN [TABLA_ESTACIONES] s
    ON d.[COLUMNA_ESTACION_ID] = s.[COLUMNA_ID_ESTACION]
WHERE d.[COLUMNA_ESTACION_ID] = @station_id   -- parámetro
  -- AND d.[COLUMNA_CALIDAD] = 0             -- si hay flag de calidad
ORDER BY d.[COLUMNA_TIMESTAMP] DESC;


-- ────────────────────────────────────────────
-- PATRÓN B: Tabla pivotada (una fila por variable)
-- → Si SELECT TOP 5 * muestra columnas: ChannelName, Value
-- ────────────────────────────────────────────

-- Lectura más reciente de una estación (patrón pivotado):
SELECT
    [COLUMNA_ESTACION_ID],
    MAX([COLUMNA_TIMESTAMP])                                AS ultima_lectura,
    MAX(CASE WHEN [COLUMNA_CANAL] = 'TempAire'
             THEN [COLUMNA_VALOR] END)                      AS temperatura,
    MAX(CASE WHEN [COLUMNA_CANAL] = 'Humedad'
             THEN [COLUMNA_VALOR] END)                      AS humedad,
    MAX(CASE WHEN [COLUMNA_CANAL] = 'Lluvia'
             THEN [COLUMNA_VALOR] END)                      AS precipitacion,
    MAX(CASE WHEN [COLUMNA_CANAL] = 'VientoVel'
             THEN [COLUMNA_VALOR] END)                      AS velocidad_viento,
    MAX(CASE WHEN [COLUMNA_CANAL] = 'VientoDir'
             THEN [COLUMNA_VALOR] END)                      AS direccion_viento,
    MAX(CASE WHEN [COLUMNA_CANAL] = 'Radiacion'
             THEN [COLUMNA_VALOR] END)                      AS radiacion_solar,
    MAX(CASE WHEN [COLUMNA_CANAL] = 'Presion'
             THEN [COLUMNA_VALOR] END)                      AS presion
FROM [TABLA_MEDICIONES]
WHERE [COLUMNA_ESTACION_ID] = @station_id
  AND [COLUMNA_TIMESTAMP] >= DATEADD(MINUTE, -30, GETDATE())
GROUP BY [COLUMNA_ESTACION_ID];


-- ────────────────────────────────────────────
-- HISTORIAL (últimas N horas) — adaptar según patrón
-- ────────────────────────────────────────────

-- Para endpoint GET /api/stations/{id}/history?hours=24
SELECT
    d.[COLUMNA_TIMESTAMP]       AS timestamp,
    d.[COLUMNA_TEMPERATURA]     AS temperatura,
    d.[COLUMNA_HUMEDAD]         AS humedad,
    d.[COLUMNA_PRECIPITACION]   AS precipitacion,
    d.[COLUMNA_VIENTO_VEL]      AS velocidad_viento,
    d.[COLUMNA_VIENTO_DIR]      AS direccion_viento,
    d.[COLUMNA_RADIACION]       AS radiacion_solar,
    d.[COLUMNA_PRESION]         AS presion
FROM [TABLA_MEDICIONES] d
WHERE d.[COLUMNA_ESTACION_ID] = @station_id
  AND d.[COLUMNA_TIMESTAMP] >= DATEADD(HOUR, -@horas, GETDATE())
ORDER BY d.[COLUMNA_TIMESTAMP] ASC;
