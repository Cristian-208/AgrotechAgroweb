"""
db_schema.py — Esquema relacional COMPLETO de la BD Insights (YDOC).
37 tablas · relaciones lógicas por columnas *ID / LOCID / TAGID.
"""

# ── Las 37 tablas de Insights (auditoría mayo 2026) ───────────
ALL_TABLES = {
    "measurements":        {"rows": 1603818, "module": "A", "role": "Histórico EAV"},
    "recentvalues":        {"rows": 172,      "module": "A", "role": "Valor actual"},
    "tags":                {"rows": 172,      "module": "A", "role": "Variables/sensores"},
    "comments":            {"rows": 104,      "module": "C", "role": "Comentarios por ubicación"},
    "accesslog":           {"rows": 39,       "module": "B", "role": "Log de accesos"},
    "params":              {"rows": 15,       "module": "H", "role": "Parámetros sistema"},
    "locations":           {"rows": 7,        "module": "A", "role": "Estaciones/nodos"},
    "DigitalAssets":       {"rows": 6,        "module": "H", "role": "Activos digitales"},
    "sysdiagrams":         {"rows": 1,        "module": "H", "role": "SQL Server interno"},
    "users":               {"rows": 1,        "module": "B", "role": "Usuarios"},
    "tagcomments":         {"rows": 0,        "module": "C", "role": "Comentarios por tag"},
    "recentcomments":      {"rows": 0,        "module": "C", "role": "Comentarios recientes"},
    "displayunits":        {"rows": 0,        "module": "H", "role": "Unidades de display"},
    "InputTags":           {"rows": 0,        "module": "G", "role": "Tags de entrada"},
    "locationusers":       {"rows": 0,        "module": "B", "role": "Usuario ↔ ubicación"},
    "reporthosts":         {"rows": 0,        "module": "D", "role": "Hosts de reportes"},
    "reportparams":        {"rows": 0,        "module": "D", "role": "Parámetros de reporte"},
    "reportqueries":       {"rows": 0,        "module": "D", "role": "Queries de reporte"},
    "reports":             {"rows": 0,        "module": "D", "role": "Reportes"},
    "SetpointTags":        {"rows": 0,        "module": "G", "role": "Tags setpoint"},
    "activitylog":         {"rows": 0,        "module": "H", "role": "Log de actividad"},
    "chartparams":         {"rows": 0,        "module": "E", "role": "Parámetros de gráfico"},
    "chartqueries":        {"rows": 0,        "module": "E", "role": "Queries de gráfico"},
    "charts":              {"rows": 0,        "module": "E", "role": "Gráficos"},
    "chartseries":         {"rows": 0,        "module": "E", "role": "Series de gráfico"},
    "conversiontableitems":{"rows": 0,        "module": "F", "role": "Items tabla conversión"},
    "conversiontables":    {"rows": 0,        "module": "F", "role": "Tablas de conversión"},
    "DAQRecognizers":      {"rows": 0,        "module": "F", "role": "Reconocedores DAQ"},
    "DAQUnits":            {"rows": 0,        "module": "F", "role": "Unidades DAQ"},
    "DataEditorTags":      {"rows": 0,        "module": "G", "role": "Tags editor de datos"},
    "DensityTags":         {"rows": 0,        "module": "G", "role": "Tags de densidad"},
    "messengerhistory":    {"rows": 0,        "module": "H", "role": "Historial mensajería"},
    "messengermessages":   {"rows": 0,        "module": "H", "role": "Mensajes"},
    "messengerpropertiesa":{"rows": 0,        "module": "H", "role": "Propiedades mensajería A"},
    "messengerpropertiesb":{"rows": 0,        "module": "H", "role": "Propiedades mensajería B"},
    "nametableitems":      {"rows": 0,        "module": "F", "role": "Items tabla nombres"},
    "nametables":          {"rows": 0,        "module": "F", "role": "Tablas de nombres"},
    "originalvalues":      {"rows": 0,        "module": "A", "role": "Valores originales"},
}

# Relaciones usadas por el dashboard (subconjunto)
RELATIONS_DASHBOARD = [
    {"from": "locations", "to": "tags", "on": "LOCID", "cardinality": "1:N"},
    {"from": "tags", "to": "recentvalues", "on": "TAGID", "cardinality": "1:1"},
    {"from": "tags", "to": "measurements", "on": "TAGID", "cardinality": "1:N"},
]

# Relaciones completas (37 tablas) — ver docs/diagrama_entidad_relacion.md
ALL_RELATIONS = [
    {"from": "locations", "to": "tags", "from_col": "LOCID", "to_col": "LOCID", "cardinality": "1:N"},
    {"from": "locations", "to": "locations", "from_col": "PARENTLOCID", "to_col": "LOCID", "cardinality": "1:N"},
    {"from": "locations", "to": "DAQUnits", "from_col": "DAQID", "to_col": "DAQID", "cardinality": "N:1"},
    {"from": "tags", "to": "recentvalues", "from_col": "TAGID", "to_col": "TAGID", "cardinality": "1:1"},
    {"from": "tags", "to": "measurements", "from_col": "TAGID", "to_col": "TAGID", "cardinality": "1:N"},
    {"from": "tags", "to": "originalvalues", "from_col": "TAGID", "to_col": "TAGID", "cardinality": "1:N"},
    {"from": "tags", "to": "tags", "from_col": "PARID", "to_col": "TAGID", "cardinality": "1:N"},
    {"from": "tags", "to": "nametables", "from_col": "NAMETABLEID", "to_col": "NAMETABLEID", "cardinality": "N:1"},
    {"from": "tags", "to": "conversiontables", "from_col": "CNVTABLEID", "to_col": "CNVTABLEID", "cardinality": "N:1"},
    {"from": "locations", "to": "comments", "from_col": "LOCID", "to_col": "LOCID", "cardinality": "1:N"},
    {"from": "locations", "to": "DigitalAssets", "from_col": "LOCID", "to_col": "LOCID", "cardinality": "1:N"},
    {"from": "locations", "to": "charts", "from_col": "LOCID", "to_col": "LOCID", "cardinality": "1:N"},
    {"from": "locations", "to": "reports", "from_col": "LOCID", "to_col": "LOCID", "cardinality": "1:N"},
    {"from": "locations", "to": "locationusers", "from_col": "LOCID", "to_col": "LOCID", "cardinality": "1:N"},
    {"from": "users", "to": "accesslog", "from_col": "USERID", "to_col": "USERID", "cardinality": "1:N"},
    {"from": "users", "to": "locationusers", "from_col": "USERID", "to_col": "USERID", "cardinality": "1:N"},
    {"from": "users", "to": "locations", "from_col": "ROOTLOCID", "to_col": "LOCID", "cardinality": "N:1"},
    {"from": "tags", "to": "tagcomments", "from_col": "TAGID", "to_col": "TAGID", "cardinality": "1:N"},
    {"from": "tags", "to": "recentcomments", "from_col": "TAGID", "to_col": "TAGID", "cardinality": "1:N"},
    {"from": "charts", "to": "chartseries", "from_col": "CHARTID", "to_col": "CHARTID", "cardinality": "1:N"},
    {"from": "charts", "to": "chartparams", "from_col": "CHARTID", "to_col": "CHARTID", "cardinality": "1:N"},
    {"from": "charts", "to": "chartqueries", "from_col": "CHARTID", "to_col": "CHARTID", "cardinality": "1:N"},
    {"from": "reports", "to": "reportparams", "from_col": "REPORTID", "to_col": "REPORTID", "cardinality": "1:N"},
    {"from": "reports", "to": "reportqueries", "from_col": "REPORTID", "to_col": "REPORTID", "cardinality": "1:N"},
    {"from": "reporthosts", "to": "reports", "from_col": "HOSTID", "to_col": "HOSTID", "cardinality": "1:N"},
    {"from": "nametables", "to": "nametableitems", "from_col": "NAMETABLEID", "to_col": "NAMETABLEID", "cardinality": "1:N"},
    {"from": "conversiontables", "to": "conversiontableitems", "from_col": "CNVTABLEID", "to_col": "CNVTABLEID", "cardinality": "1:N"},
    {"from": "tags", "to": "InputTags", "from_col": "TAGID", "to_col": "TAGID", "cardinality": "1:N"},
    {"from": "tags", "to": "SetpointTags", "from_col": "TAGID", "to_col": "TAGID", "cardinality": "1:N"},
    {"from": "tags", "to": "DataEditorTags", "from_col": "TAGID", "to_col": "TAGID", "cardinality": "1:N"},
    {"from": "tags", "to": "DensityTags", "from_col": "TAGID", "to_col": "PRODUCTTAGID", "cardinality": "1:N"},
]

FRONTEND_STATION_TO_LOCID = {1: 105, 2: 101, 3: 106, 4: 104, 5: 103, 6: 102}
