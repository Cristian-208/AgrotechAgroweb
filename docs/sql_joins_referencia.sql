-- ============================================================
-- UPEC Weather Dashboard — JOINs de referencia (BD Insights)
-- Relaciones lógicas usadas en db_service.py
-- ============================================================

-- RELACIÓN 1: locations (1) ──< (N) tags
-- RELACIÓN 2: tags (1) ──< (N) measurements
-- RELACIÓN 3: tags (1) ──|| (1) recentvalues
-- RELACIÓN 4: locations (1) ──< (N) locations  [PARENTLOCID]

-- ── Estaciones de la red UPEC ───────────────────────────────
-- LOCID: 101 Huaca, 102 Cayambe, 103 Concepción,
--        104 Mira, 105 Tulcán, 106 Cuba

-- 1) Última lectura por estación (Dashboard)
SELECT t.TAGNAME, r.TIMEOFMEASUREMENT, r.MEASUREDVALUE
FROM recentvalues r
INNER JOIN tags t ON r.TAGID = t.TAGID
WHERE t.LOCID = 101;

-- 2) Historial pivoteable por estación
SELECT t.TAGNAME, m.TIMEOFMEASUREMENT, m.MEASUREDVALUE
FROM measurements m
INNER JOIN tags t ON m.TAGID = t.TAGID
WHERE t.LOCID = 101
ORDER BY m.TIMEOFMEASUREMENT DESC;

-- 3) Todos los registros con nombre de estación (pestaña Datos)
SELECT
    l.LOCNAME,
    t.TAGNAME,
    m.TIMEOFMEASUREMENT,
    m.MEASUREDVALUE
FROM measurements m
INNER JOIN tags t ON m.TAGID = t.TAGID
LEFT JOIN locations l ON t.LOCID = l.LOCID
WHERE t.LOCID IN (101, 102, 103, 104, 105, 106)
ORDER BY m.TIMEOFMEASUREMENT DESC;

-- 4) Conteo total (stats API)
SELECT COUNT(*)
FROM measurements m
INNER JOIN tags t ON m.TAGID = t.TAGID
WHERE t.LOCID IN (101, 102, 103, 104, 105, 106);

-- 5) Jerarquía de ubicaciones
SELECT child.LOCID, child.LOCNAME, parent.LOCNAME AS grupo_padre
FROM locations child
LEFT JOIN locations parent ON child.PARENTLOCID = parent.LOCID
ORDER BY child.LOCID;
