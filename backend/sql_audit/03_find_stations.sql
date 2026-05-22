-- ============================================================
-- 03_find_stations.sql
-- Busca columnas relacionadas con ESTACIONES en todos los idiomas.
-- YDOC es marca alemana — puede tener nombres en alemán, inglés o español.
-- ============================================================

SELECT
    TABLE_NAME      AS tabla,
    COLUMN_NAME     AS columna,
    DATA_TYPE       AS tipo
FROM INFORMATION_SCHEMA.COLUMNS
WHERE
    -- Inglés (versiones modernas de YDOC)
    LOWER(COLUMN_NAME) LIKE '%station%'
    OR LOWER(COLUMN_NAME) LIKE '%location%'
    OR LOWER(COLUMN_NAME) LIKE '%site%'
    OR LOWER(COLUMN_NAME) LIKE '%logger%'
    -- Alemán (Young Developments GmbH — posibles nombres internos)
    OR LOWER(COLUMN_NAME) LIKE '%station%'
    OR LOWER(COLUMN_NAME) LIKE '%standort%'
    OR LOWER(COLUMN_NAME) LIKE '%messstation%'
    OR LOWER(COLUMN_NAME) LIKE '%gerat%'      -- "Gerät" = dispositivo
    OR LOWER(COLUMN_NAME) LIKE '%anlage%'
    -- Español (si técnicos UPEC configuraron localización)
    OR LOWER(COLUMN_NAME) LIKE '%estacion%'
    OR LOWER(COLUMN_NAME) LIKE '%ubicacion%'
    OR LOWER(COLUMN_NAME) LIKE '%equipo%'
    OR LOWER(COLUMN_NAME) LIKE '%dispositivo%'
    -- Coordenadas (universales — siempre aparecen con estas palabras)
    OR LOWER(COLUMN_NAME) LIKE '%lat%'
    OR LOWER(COLUMN_NAME) LIKE '%lon%'
    OR LOWER(COLUMN_NAME) LIKE '%coord%'
    OR LOWER(COLUMN_NAME) LIKE '%altitude%'
    OR LOWER(COLUMN_NAME) LIKE '%elevation%'
    OR LOWER(COLUMN_NAME) LIKE '%altitud%'
    OR LOWER(COLUMN_NAME) LIKE '%hohe%'       -- "Höhe" = altitud en alemán
    -- Nombres y descripciones
    OR LOWER(COLUMN_NAME) LIKE '%name%'
    OR LOWER(COLUMN_NAME) LIKE '%nombre%'
    OR LOWER(COLUMN_NAME) LIKE '%description%'
    OR LOWER(COLUMN_NAME) LIKE '%descripcion%'
ORDER BY TABLE_NAME, COLUMN_NAME;

-- ============================================================
-- Siguiente paso:
--   SELECT TOP 20 * FROM [tabla_candidata_de_estaciones];
--   Verificar que hay exactamente 6 filas (una por EMA UPEC).
-- ============================================================
