-- ============================================================
-- 01_list_tables.sql
-- EJECUTAR PRIMERO el jueves 9 AM.
-- Objetivo: mapa general de la base de datos YDOC INSIGHT.
--
-- INSTRUCCIONES:
--   1. Ejecutar este script en SSMS o DBeaver conectado al servidor UPEC.
--   2. Anotar las 10 tablas con más filas — ahí están los datos.
--   3. Pasar esos nombres al script 02_explore_columns.sql.
-- ============================================================

SELECT
    t.TABLE_SCHEMA                          AS esquema,
    t.TABLE_NAME                            AS tabla,
    ISNULL(p.rows, 0)                       AS filas_aproximadas,
    -- Número de columnas por tabla (útil para identificar tablas de datos)
    (
        SELECT COUNT(*)
        FROM INFORMATION_SCHEMA.COLUMNS c
        WHERE c.TABLE_NAME = t.TABLE_NAME
          AND c.TABLE_SCHEMA = t.TABLE_SCHEMA
    )                                        AS num_columnas
FROM INFORMATION_SCHEMA.TABLES t
LEFT JOIN sys.partitions p
    ON  p.object_id = OBJECT_ID(t.TABLE_SCHEMA + '.' + t.TABLE_NAME)
    AND p.index_id IN (0, 1)
WHERE t.TABLE_TYPE = 'BASE TABLE'
ORDER BY filas_aproximadas DESC;

-- ============================================================
-- Qué buscar en los resultados:
--   - Tabla con MÁS filas = tabla de mediciones (datos crudos)
--   - Tabla con ~6 filas  = tabla de estaciones (una por EMA)
--   - Tabla con columnas numéricas = tabla de canales/variables
-- ============================================================
