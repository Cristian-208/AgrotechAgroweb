-- ============================================================
-- 04_find_measurements.sql
-- Busca la tabla principal de mediciones / valores.
-- Es la tabla con más filas (identificada en script 01).
-- ============================================================

SELECT
    TABLE_NAME      AS tabla,
    COLUMN_NAME     AS columna,
    DATA_TYPE       AS tipo
FROM INFORMATION_SCHEMA.COLUMNS
WHERE
    -- Valores numéricos de medición
    LOWER(COLUMN_NAME) LIKE '%value%'
    OR LOWER(COLUMN_NAME) LIKE '%val%'
    OR LOWER(COLUMN_NAME) LIKE '%measurement%'
    OR LOWER(COLUMN_NAME) LIKE '%reading%'
    OR LOWER(COLUMN_NAME) LIKE '%data%'
    -- Alemán
    OR LOWER(COLUMN_NAME) LIKE '%wert%'         -- "Wert" = valor
    OR LOWER(COLUMN_NAME) LIKE '%messwert%'     -- "Messwert" = valor medido
    OR LOWER(COLUMN_NAME) LIKE '%messung%'      -- "Messung" = medición
    OR LOWER(COLUMN_NAME) LIKE '%kanal%'        -- "Kanal" = canal
    -- Español
    OR LOWER(COLUMN_NAME) LIKE '%valor%'
    OR LOWER(COLUMN_NAME) LIKE '%medicion%'
    OR LOWER(COLUMN_NAME) LIKE '%lectura%'
    OR LOWER(COLUMN_NAME) LIKE '%canal%'
    -- Timestamps — siempre presentes en tablas de datos
    OR LOWER(COLUMN_NAME) LIKE '%time%'
    OR LOWER(COLUMN_NAME) LIKE '%date%'
    OR LOWER(COLUMN_NAME) LIKE '%timestamp%'
    OR LOWER(COLUMN_NAME) LIKE '%recorded%'
    OR LOWER(COLUMN_NAME) LIKE '%zeit%'         -- "Zeit" = tiempo
    OR LOWER(COLUMN_NAME) LIKE '%datum%'        -- "Datum" = fecha
    OR LOWER(COLUMN_NAME) LIKE '%fecha%'
    OR LOWER(COLUMN_NAME) LIKE '%hora%'
    -- IDs de relación
    OR LOWER(COLUMN_NAME) LIKE '%channel%'
    OR LOWER(COLUMN_NAME) LIKE '%sensor%'
    OR LOWER(COLUMN_NAME) LIKE '%variable%'
ORDER BY TABLE_NAME, COLUMN_NAME;

-- ============================================================
-- Patrones comunes en software de datalogger:
--
-- PATRÓN A (columnar) — una columna por variable:
--   | StationID | Timestamp | Temperatura | Humedad | Lluvia | ...
--   → Más fácil de consultar, query directa
--
-- PATRÓN B (pivotado) — una fila por variable:
--   | StationID | Timestamp | ChannelName | Value |
--   | 1         | 2024-01-01| "TempAire"  | 11.3  |
--   | 1         | 2024-01-01| "Humedad"   | 78.0  |
--   → Requiere PIVOT o GROUP BY con CASE WHEN
--
-- Identificar el patrón con:
--   SELECT TOP 10 * FROM [tabla_mediciones] ORDER BY [timestamp] DESC;
-- ============================================================
