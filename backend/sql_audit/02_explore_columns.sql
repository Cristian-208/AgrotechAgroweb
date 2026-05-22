-- ============================================================
-- 02_explore_columns.sql
-- EJECUTAR para cada tabla candidata identificada en el script 01.
-- Objetivo: entender la estructura de cada tabla.
--
-- INSTRUCCIONES:
--   Reemplazar 'NOMBRE_TABLA' con el nombre real de cada tabla.
--   Ejecutar una vez por tabla candidata.
-- ============================================================

-- Columnas de una tabla específica
SELECT
    ORDINAL_POSITION                AS pos,
    COLUMN_NAME                     AS columna,
    DATA_TYPE                       AS tipo,
    CHARACTER_MAXIMUM_LENGTH        AS max_chars,
    IS_NULLABLE                     AS nullable,
    COLUMN_DEFAULT                  AS valor_default
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_NAME = 'NOMBRE_TABLA'    -- ← cambiar aquí
ORDER BY ORDINAL_POSITION;

-- Ver una muestra de datos reales (5 filas)
-- SELECT TOP 5 * FROM [NOMBRE_TABLA];

-- Ver los valores mínimo y máximo de columnas numéricas
-- (útil para identificar qué columna es temperatura, humedad, etc.)
-- SELECT
--     MIN([columna_candidata]) AS minimo,
--     MAX([columna_candidata]) AS maximo,
--     AVG([columna_candidata]) AS promedio,
--     COUNT([columna_candidata]) AS total_no_nulos
-- FROM [NOMBRE_TABLA];

-- ============================================================
-- Rangos físicos esperados por variable:
--   Temperatura:      -10 a 45 °C
--   Humedad:          0 a 100 %
--   Precipitación:    0 a 150 mm
--   Viento velocidad: 0 a 35 m/s
--   Radiación solar:  0 a 1300 W/m²
--   Presión:          800 a 1050 hPa
-- ============================================================
