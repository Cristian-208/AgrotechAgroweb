-- ============================================================
-- 05_sample_data.sql
-- Muestra datos reales para entender el contenido de la BD.
-- Reemplazar los nombres entre corchetes con los reales.
-- ============================================================

-- 1. ¿Cuántas estaciones hay en la BD? (esperamos 6)
-- SELECT COUNT(*) AS total_estaciones FROM [TABLA_ESTACIONES];
-- SELECT * FROM [TABLA_ESTACIONES];

-- 2. ¿Qué rango de fechas tiene la BD?
--    Crucial para saber si hay datos históricos y cuántos.
SELECT
    MIN([COLUMNA_TIMESTAMP])    AS fecha_mas_antigua,
    MAX([COLUMNA_TIMESTAMP])    AS fecha_mas_reciente,
    DATEDIFF(DAY,
        MIN([COLUMNA_TIMESTAMP]),
        MAX([COLUMNA_TIMESTAMP]))   AS dias_de_historia,
    COUNT(*)                    AS total_registros
FROM [TABLA_MEDICIONES];

-- 3. ¿Con qué frecuencia llegan los datos? (esperamos 5-15 min)
SELECT TOP 20
    [COLUMNA_ESTACION_ID]   AS estacion,
    [COLUMNA_TIMESTAMP]     AS fecha_hora
FROM [TABLA_MEDICIONES]
WHERE [COLUMNA_ESTACION_ID] = 1    -- Primera estación
ORDER BY [COLUMNA_TIMESTAMP] DESC;

-- 4. ¿Los timestamps son UTC o local Ecuador (UTC-5)?
--    Si la hora aparece 5 horas adelantada → es UTC
--    Corrección: DATEADD(HOUR, -5, [COLUMNA_TIMESTAMP])
SELECT TOP 5
    [COLUMNA_TIMESTAMP]                                     AS timestamp_original,
    DATEADD(HOUR, -5, [COLUMNA_TIMESTAMP])                 AS timestamp_ecuador,
    GETDATE()                                               AS hora_actual_servidor,
    DATEADD(HOUR, -5, GETDATE())                           AS hora_ecuador_estimada
FROM [TABLA_MEDICIONES]
ORDER BY [COLUMNA_TIMESTAMP] DESC;

-- 5. ¿Hay datos nulos o valores anómalos?
SELECT
    SUM(CASE WHEN [COLUMNA_TEMP] IS NULL THEN 1 ELSE 0 END)     AS nulos_temp,
    MIN([COLUMNA_TEMP])                                          AS min_temp,
    MAX([COLUMNA_TEMP])                                          AS max_temp,
    SUM(CASE WHEN [COLUMNA_TEMP] < -10
              OR [COLUMNA_TEMP] > 45 THEN 1 ELSE 0 END)         AS valores_anomalos_temp
FROM [TABLA_MEDICIONES];

-- 6. ¿Hay columna de calidad / flag de error?
--    Ejecutar 02_explore_columns.sql en la tabla de mediciones
--    y buscar columnas tipo: Quality, Flag, Status, Valid, Calidad
--    Si existe, usar: WHERE [COLUMNA_CALIDAD] = 0 (o el valor de "OK")
