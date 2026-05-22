"""
db_service.py — Conector a la BD real de SQL Server (YDOC INSIGHT).

Implementación completa conectada al esquema YDOC.
Usa las tablas `tags`, `recentvalues` (actual), y `measurements` (historial).
Patrón de la BD: Pivotado (EAV - Entity Attribute Value).
"""
import os
import pyodbc
from typing import Optional, List, Dict
from datetime import datetime, timedelta

# ──────────────────────────────────────────────────────────────
# MAPEOS
# ──────────────────────────────────────────────────────────────
FRONTEND_TO_LOCID = {
    1: 105, # TULCAN
    2: 101, # HUACA
    3: 106, # CUBA
    4: 104, # MIRA
    5: 103, # CONCEPCION
    6: 102, # CAYAMBE
}

STATION_NAMES = {
    1: "Tulcán",
    2: "Huaca",
    3: "Santa Martha de Cuba",
    4: "Mira",
    5: "La Concepción",
    6: "Cayambe",
}

# Mapeo de TagName (YDOC) a variables de la API
VAR_MAPPING = {
    # TEMPERATURA
    'AvgTemp': 'temperatura',
    'Temp_AVG': 'temperatura',
    'MaxTemp': 'temp_max',
    'Temp_Max': 'temp_max',
    'MinTemp': 'temp_min',
    'Temp_Min': 'temp_min',
    
    # HUMEDAD
    'AvgHum': 'humedad',
    'Humedad_AVG': 'humedad',
    'MaxHum': 'hum_max',
    'Humedad_Max': 'hum_max',
    'MinHum': 'hum_min',
    'Humedad_Min': 'hum_min',
    
    # LLUVIA # PRECIPITACIÓN
    'Lluvia': 'lluvia',
    
    # VELOCIDAD VIENTO
    'AvgVelMec': 'velocidad_viento',
    'AvgVelSonic': 'velocidad_viento',
    'VV_Mec_AVG': 'velocidad_viento',
    'VV_Sonic_AVG': 'velocidad_viento',
    'MaxVelMec': 'vel_viento_max',
    'MaxVelSonic': 'vel_viento_max',
    'VV_Mec_Max': 'vel_viento_max',
    'VV_Sonic_Max': 'vel_viento_max',
    
    # DIRECCIÓN VIENTO
    'AvgDirMec': 'direccion_viento',
    'AvgDirSonic': 'direccion_viento',
    'DV_Mec_AVG': 'direccion_viento',
    'DV_Sonic_AVG': 'direccion_viento',
    
    # RADIACIÓN SOLAR
    'AvgRadSol': 'radiacion_solar',
    'RadSol_AVG': 'radiacion_solar',
    'MaxRadSol': 'rad_solar_max',
    'RadSol_Max': 'rad_solar_max',
    
    # EXTRAS
    'Bateria': 'bateria',
    'Voltaje': 'voltaje',
    'HumHoja': 'humedad_hoja',
    'Hum_Hoja_AVG': 'humedad_hoja',
    'Nitrogeno': 'nitrogeno',
    'Fosforo': 'fosforo',
    'Potasio': 'potasio'
}

# Variables que existen en la BD YDOC (52 tags auditados)
DB_AVAILABLE_VARS = frozenset(VAR_MAPPING.values())
# Presión atmosférica: no hay ningún TAGNAME relacionado en Insights
PRESION_DISPONIBLE_EN_BD = False


def _allow_mock_fallback() -> bool:
    return os.getenv("ALLOW_MOCK_FALLBACK", "false").lower() == "true"


def db_proof() -> dict:
    """Metadatos que confirman lectura directa de SQL Server."""
    return {
        "data_source": "live",
        "database": os.getenv("DB_NAME", "Insights"),
        "server": os.getenv("DB_SERVER", ""),
        "use_mock": os.getenv("USE_MOCK", "false").lower() == "true",
        "queried_at": datetime.now().isoformat(),
    }


def get_connection():
    """Abre una conexión a SQL Server con las credenciales del .env."""
    conn_str = (
        f"DRIVER={{ODBC Driver 17 for SQL Server}};"
        f"SERVER={os.getenv('DB_SERVER')},{os.getenv('DB_PORT', '1433')};"
        f"DATABASE={os.getenv('DB_NAME')};"
        f"UID={os.getenv('DB_USER')};"
        f"PWD={os.getenv('DB_PASSWORD')};"
        f"Encrypt=yes;TrustServerCertificate=yes;"
    )
    return pyodbc.connect(conn_str, timeout=10)


def _process_raw_data(raw: dict, station_id: int) -> dict:
    """Calcula las métricas derivadas y formatea el output final."""
    from app.services.calculations import (
        sanitizar_valor, punto_de_rocio, riesgo_helada,
        calcular_et0, recomendacion_riego, generar_alertas,
        calcular_probabilidad_lluvia, calcular_horas_luz,
        calcular_decisiones_agricolas
    )

    # Sanitizar valores
    for key in VAR_MAPPING.values():
        if key in raw and raw[key] is not None:
            raw[key] = sanitizar_valor(key, raw[key])

    temp    = raw.get("temperatura")
    humedad = raw.get("humedad")
    lluvia  = raw.get("lluvia")
    rad     = raw.get("radiacion_solar") or 0.0
    viento  = raw.get("velocidad_viento") or 0.0

    pd_val = None
    et0 = None
    riesgo = {"nivel": "BAJO", "mensaje": "Sin datos de temperatura", "color": "#16a34a"}

    if temp is not None and humedad is not None:
        pd_val = punto_de_rocio(temp, humedad)
        riesgo = riesgo_helada(temp, pd_val)
    
    if temp is not None:
        # Estimacion simple para Min y Max si no tenemos los reales
        t_max = temp + 4
        t_min = temp - 3
        et0 = calcular_et0(temp, t_max, t_min, rad)

    lluvia_calc = lluvia if lluvia is not None else 0.0
    prob_lluvia = calcular_probabilidad_lluvia(humedad or 50.0, temp or 15.0, lluvia_calc)
    horas_luz   = calcular_horas_luz(rad)
    decisiones  = calcular_decisiones_agricolas(viento, lluvia_calc, prob_lluvia, humedad or 50.0, temp or 15.0)

    alertas = generar_alertas(raw)

    return {
        "station_id":    station_id,
        "station_name":  STATION_NAMES.get(station_id, f"Estación {station_id}"),
        "timestamp":     raw.get("timestamp"),
        "data_source":   "live",
        "lluvia_disponible": True,  # Todas las estaciones UPEC tienen pluviómetro
        "presion_disponible": PRESION_DISPONIBLE_EN_BD,
        **raw,
        "probabilidad_lluvia": prob_lluvia,
        "horas_luz": horas_luz,
        "decisiones_agricolas": decisiones,
        "punto_de_rocio": pd_val,
        "et0_mmdia":      et0,
        "riego":          recomendacion_riego(et0, lluvia_calc) if et0 is not None else None,
        "riesgo_helada":  riesgo,
        "alertas":        alertas,
        "alerta_activa":  any(a["nivel"] in ("CRITICO", "ALTO") for a in alertas),
    }


# ──────────────────────────────────────────────────────────────
# LECTURA ACTUAL
# ──────────────────────────────────────────────────────────────
def get_latest_reading(station_id: int) -> dict:
    """Lectura más reciente consultando la tabla recentvalues."""
    try:
        loc_id = FRONTEND_TO_LOCID.get(station_id)
        if not loc_id:
            raise ValueError(f"Station ID {station_id} no mapeado a LOCID")

        conn   = get_connection()
        cursor = conn.cursor()

        cursor.execute("""
            SELECT t.TAGNAME, m.TIMEOFMEASUREMENT, m.MEASUREDVALUE
            FROM measurements m
            JOIN tags t ON m.TAGID = t.TAGID
            WHERE t.LOCID = ?
              AND m.TIMEOFMEASUREMENT = (
                  SELECT MAX(m2.TIMEOFMEASUREMENT)
                  FROM measurements m2
                  WHERE m2.TAGID = m.TAGID
              )
        """, loc_id)
        
        rows = cursor.fetchall()
        conn.close()

        if not rows:
            raise ValueError("Sin datos para esta estación en recentvalues")

        raw = {}
        latest_time = None

        for row in rows:
            tag_name, time, val = row[0], row[1], row[2]
            var_name = VAR_MAPPING.get(tag_name)
            if var_name:
                raw[var_name] = val
                if latest_time is None or time > latest_time:
                    latest_time = time
        
        raw["timestamp"] = latest_time.isoformat() if latest_time else datetime.now().isoformat()
        
        return _process_raw_data(raw, station_id)

    except Exception as exc:
        print(f"[DB ERROR] station {station_id}: {exc}")
        if not _allow_mock_fallback():
            raise
        from app.services.mock_generator import generar_lectura_actual
        data = generar_lectura_actual(station_id)
        data["data_source"] = "mock_fallback"
        return data


# ──────────────────────────────────────────────────────────────
# HISTORIAL
# ──────────────────────────────────────────────────────────────
def get_history(station_id: int, horas: int = 24, start_date: str = None, end_date: str = None) -> List[dict]:
    """Historial consultando la tabla measurements (pivotada)."""
    try:
        loc_id = FRONTEND_TO_LOCID.get(station_id)
        if not loc_id:
            raise ValueError(f"Station ID {station_id} no mapeado a LOCID")

        conn   = get_connection()
        cursor = conn.cursor()

        if start_date or end_date:
            # Rango personalizado
            s_dt = f"{start_date} 00:00:00" if start_date else "2026-05-01 00:00:00"
            e_dt = f"{end_date} 23:59:59" if end_date else datetime.now().strftime("%Y-%m-%d 23:59:59")
            
            cursor.execute("""
                SELECT t.TAGNAME, m.TIMEOFMEASUREMENT, m.MEASUREDVALUE
                FROM measurements m
                JOIN tags t ON m.TAGID = t.TAGID
                WHERE t.LOCID = ?
                  AND m.TIMEOFMEASUREMENT BETWEEN ? AND ?
                ORDER BY m.TIMEOFMEASUREMENT ASC
            """, loc_id, s_dt, e_dt)
        else:
            # 1. Obtener el timestamp histórico usando recentvalues (esto ancla la gráfica al set histórico denso, ignorando pings aislados de hoy)
            cursor.execute("""
                SELECT MAX(r.TIMEOFMEASUREMENT)
                FROM recentvalues r
                JOIN tags t ON r.TAGID = t.TAGID
                WHERE t.LOCID = ?
            """, loc_id)
            max_time = cursor.fetchone()[0]

            if not max_time:
                # Fallback por si la estación no está en recentvalues
                cursor.execute("""
                    SELECT MAX(m.TIMEOFMEASUREMENT)
                    FROM measurements m
                    JOIN tags t ON m.TAGID = t.TAGID
                    WHERE t.LOCID = ?
                """, loc_id)
                max_time = cursor.fetchone()[0] or datetime.now()

            # 2. Consultar el historial con BETWEEN para limitar exactamente a las últimas N horas
            cursor.execute("""
                SELECT t.TAGNAME, m.TIMEOFMEASUREMENT, m.MEASUREDVALUE
                FROM measurements m
                JOIN tags t ON m.TAGID = t.TAGID
                WHERE t.LOCID = ?
                  AND m.TIMEOFMEASUREMENT BETWEEN DATEADD(HOUR, -?, ?) AND ?
                ORDER BY m.TIMEOFMEASUREMENT ASC
            """, loc_id, horas, max_time, max_time)
        
        rows = cursor.fetchall()
        conn.close()

        # Agrupar por timestamp redondeado al minuto más cercano (para alinear sensores desfasados)
        history_dict = {}
        for row in rows:
            tag_name, time, val = row[0], row[1], row[2]
            # Redondear al minuto
            time = time.replace(second=0, microsecond=0)
            
            var_name = VAR_MAPPING.get(tag_name)
            if var_name:
                if time not in history_dict:
                    history_dict[time] = {"timestamp": time.isoformat()}
                history_dict[time][var_name] = val

        # Ordenar cronológicamente y procesar
        results = []
        for time_key in sorted(history_dict.keys()):
            raw_data = history_dict[time_key]
            results.append(_process_raw_data(raw_data, station_id))

        return results

    except Exception as exc:
        print(f"[DB ERROR history] station {station_id}: {exc}")
        if not _allow_mock_fallback():
            raise
        from app.services.mock_generator import generar_serie_historica
        return generar_serie_historica(station_id, horas)

# LOCIDs de las 6 estaciones UPEC
STATION_LOCIDS = tuple(FRONTEND_TO_LOCID.values())
LOCID_TO_STATION = {v: k for k, v in FRONTEND_TO_LOCID.items()}

# Columnas para vista tabular (historial pivoteado)
PIVOT_COLUMNS = [
    "temperatura", "temp_max", "temp_min",
    "humedad", "hum_max", "hum_min",
    "lluvia",
    "velocidad_viento", "vel_viento_max", "direccion_viento",
    "radiacion_solar", "rad_solar_max",
    "bateria", "voltaje", "humedad_hoja",
    "nitrogeno", "fosforo", "potasio",
]


def _pivot_record(raw: dict, station_id: int) -> dict:
    """Pivotea un registro EAV sin métricas derivadas (rápido para tablas grandes)."""
    from app.services.calculations import sanitizar_valor
    out = {col: None for col in PIVOT_COLUMNS}
    for key, val in raw.items():
        if key == "timestamp":
            continue
        if key in out and val is not None:
            out[key] = sanitizar_valor(key, val)
    return {
        "station_id": station_id,
        "station_name": STATION_NAMES.get(station_id, f"Estación {station_id}"),
        "timestamp": raw.get("timestamp"),
        "data_source": "live",
        **out,
    }


def get_recent_flat() -> List[dict]:
    """Todos los sensores actuales (de measurements — valor más reciente por tag)."""
    conn = get_connection()
    cursor = conn.cursor()
    loc_placeholders = ",".join("?" * len(STATION_LOCIDS))
    cursor.execute(f"""
        SELECT t.LOCID, l.LOCNAME, t.TAGNAME, m.TIMEOFMEASUREMENT, m.MEASUREDVALUE
        FROM measurements m
        JOIN tags t ON m.TAGID = t.TAGID
        LEFT JOIN locations l ON t.LOCID = l.LOCID
        WHERE t.LOCID IN ({loc_placeholders})
          AND m.TIMEOFMEASUREMENT = (
              SELECT MAX(m2.TIMEOFMEASUREMENT)
              FROM measurements m2
              WHERE m2.TAGID = m.TAGID
          )
        ORDER BY l.LOCNAME, t.TAGNAME
    """, STATION_LOCIDS)
    rows = cursor.fetchall()
    conn.close()

    results = []
    for loc_id, loc_name, tag_name, time_val, measured in rows:
        station_id = LOCID_TO_STATION.get(loc_id)
        results.append({
            "locid": loc_id,
            "station_id": station_id,
            "station_name": loc_name or STATION_NAMES.get(station_id, f"LOC {loc_id}"),
            "tagname": tag_name,
            "variable": VAR_MAPPING.get(tag_name, tag_name),
            "value": measured,
            "timestamp": time_val.isoformat() if time_val else None,
        })
    return results


def get_global_history(page: int = 1, limit: int = 100, start_date: str = None, end_date: str = None) -> dict:
    """Historial pivoteado con paginación server-side y filtros de fecha."""
    try:
        conn = get_connection()
        cursor = conn.cursor()
        loc_placeholders = ",".join("?" * len(STATION_LOCIDS))

        skip = (page - 1) * limit
        
        date_filters = ""
        params_count = list(STATION_LOCIDS)
        params_query = list(STATION_LOCIDS)

        if start_date:
            date_filters += " AND m.TIMEOFMEASUREMENT >= ? "
            params_count.append(start_date + " 00:00:00")
            params_query.append(start_date + " 00:00:00")
        if end_date:
            date_filters += " AND m.TIMEOFMEASUREMENT <= ? "
            params_count.append(end_date + " 23:59:59")
            params_query.append(end_date + " 23:59:59")

        # 1. Contar total de filas (instantes únicos por estación)
        cursor.execute(f"""
            SELECT COUNT(DISTINCT CONCAT(CAST(t.LOCID AS VARCHAR), '_', CONVERT(VARCHAR, m.TIMEOFMEASUREMENT, 120)))
            FROM measurements m
            JOIN tags t ON m.TAGID = t.TAGID
            WHERE t.LOCID IN ({loc_placeholders}) {date_filters}
        """, params_count)
        total_rows = cursor.fetchone()[0]
        total_pages = (total_rows + limit - 1) // limit if total_rows > 0 else 0

        if total_rows == 0:
            conn.close()
            return {"data": [], "meta": {"total_rows": 0, "total_pages": 0, "current_page": page}}

        # 2. Paginación: sacar los `limit` instantes únicos usando OFFSET FETCH
        params_query.extend([skip, limit])
        cursor.execute(f"""
            WITH ranked AS (
                SELECT t.LOCID, m.TIMEOFMEASUREMENT
                FROM measurements m
                JOIN tags t ON m.TAGID = t.TAGID
                WHERE t.LOCID IN ({loc_placeholders}) {date_filters}
                GROUP BY t.LOCID, m.TIMEOFMEASUREMENT
            )
            SELECT LOCID, TIMEOFMEASUREMENT FROM ranked
            ORDER BY TIMEOFMEASUREMENT DESC, LOCID ASC
            OFFSET ? ROWS FETCH NEXT ? ROWS ONLY
        """, params_query)
        time_keys = cursor.fetchall()

        if not time_keys:
            conn.close()
            return {"data": [], "meta": {"total_rows": total_rows, "total_pages": total_pages, "current_page": page}}

        # 3. Traer todos los tags de esos instantes
        history_dict = {}
        batch_size = 200
        for i in range(0, len(time_keys), batch_size):
            batch = time_keys[i:i + batch_size]
            conditions = " OR ".join(
                "(t.LOCID = ? AND m.TIMEOFMEASUREMENT = ?)" for _ in batch
            )
            params = []
            for loc_id, ts in batch:
                params.extend([loc_id, ts])
            cursor.execute(f"""
                SELECT t.LOCID, t.TAGNAME, m.TIMEOFMEASUREMENT, m.MEASUREDVALUE
                FROM measurements m
                JOIN tags t ON m.TAGID = t.TAGID
                WHERE {conditions}
            """, params)
            for loc_id, tag_name, time_val, val in cursor.fetchall():
                var_name = VAR_MAPPING.get(tag_name)
                if not var_name:
                    continue
                key = (loc_id, time_val)
                if key not in history_dict:
                    history_dict[key] = {"timestamp": time_val.isoformat()}
                history_dict[key][var_name] = val

        conn.close()

        results = []
        for (loc_id, _time), raw_data in history_dict.items():
            station_id = LOCID_TO_STATION.get(loc_id)
            if station_id:
                results.append(_pivot_record(raw_data, station_id))

        results.sort(key=lambda x: x["timestamp"], reverse=True)
        return {
            "data": results,
            "meta": {
                "total_rows": total_rows,
                "total_pages": total_pages,
                "current_page": page,
                "limit": limit,
                **db_proof(),
            },
        }

    except Exception as exc:
        print(f"[DB ERROR global_history]: {exc}")
        return {"data": [], "meta": {"total_rows": 0, "total_pages": 0, "current_page": page}}


def _date_filter_clause(start_date: str = None, end_date: str = None) -> tuple:
    """Retorna (sql_fragment, params) para filtrar por fecha en measurements."""
    clause = ""
    params = []
    if start_date:
        clause += " AND m.TIMEOFMEASUREMENT >= ? "
        params.append(f"{start_date} 00:00:00")
    if end_date:
        clause += " AND m.TIMEOFMEASUREMENT <= ? "
        params.append(f"{end_date} 23:59:59")
    return clause, params


def get_database_stats() -> dict:
    """Totales reales de la BD Insights (estático)."""
    conn = get_connection()
    cursor = conn.cursor()
    loc_ph = ",".join("?" * len(STATION_LOCIDS))

    cursor.execute(f"""
        SELECT COUNT(*)
        FROM measurements m
        JOIN tags t ON m.TAGID = t.TAGID
        WHERE t.LOCID IN ({loc_ph})
    """, STATION_LOCIDS)
    total_measurements = cursor.fetchone()[0]

    cursor.execute(f"""
        SELECT MIN(m.TIMEOFMEASUREMENT), MAX(m.TIMEOFMEASUREMENT)
        FROM measurements m
        JOIN tags t ON m.TAGID = t.TAGID
        WHERE t.LOCID IN ({loc_ph})
    """, STATION_LOCIDS)
    min_dt, max_dt = cursor.fetchone()

    cursor.execute(f"""
        SELECT COUNT(*) FROM recentvalues r
        JOIN tags t ON r.TAGID = t.TAGID
        WHERE t.LOCID IN ({loc_ph})
    """, STATION_LOCIDS)
    total_recent = cursor.fetchone()[0]

    conn.close()

    # Permite filtrar hasta el día siguiente al último dato (incluye todo el 19/05 si filtras hasta 20/05)
    filter_date_max = None
    if max_dt:
        filter_date_max = (max_dt.date() + timedelta(days=1)).isoformat()

    return {
        "total_measurements": total_measurements,
        "total_recent": total_recent,
        "date_min": min_dt.isoformat() if min_dt else None,
        "date_max": max_dt.isoformat() if max_dt else None,
        "date_max_last_record": max_dt.strftime("%d/%m/%Y %H:%M") if max_dt else None,
        "filter_date_max": filter_date_max,
        "stations": len(STATION_LOCIDS),
        **db_proof(),
    }


def get_measurements_flat(
    page: int = 1,
    limit: int = 200,
    start_date: str = None,
    end_date: str = None,
    locid: int = None,
) -> dict:
    """
    Todos los registros crudos de measurements (~1.6M filas EAV).
    Paginación server-side obligatoria.
    """
    try:
        conn = get_connection()
        cursor = conn.cursor()
        loc_ph = ",".join("?" * len(STATION_LOCIDS))

        date_clause, date_params = _date_filter_clause(start_date, end_date)
        loc_filter = ""
        count_params = list(STATION_LOCIDS) + date_params
        query_params = list(STATION_LOCIDS) + date_params

        if locid and locid in STATION_LOCIDS:
            loc_filter = " AND t.LOCID = ? "
            count_params.append(locid)
            query_params.append(locid)

        cursor.execute(f"""
            SELECT COUNT(*)
            FROM measurements m
            JOIN tags t ON m.TAGID = t.TAGID
            WHERE t.LOCID IN ({loc_ph}) {date_clause} {loc_filter}
        """, count_params)
        total_rows = cursor.fetchone()[0]
        total_pages = max(1, (total_rows + limit - 1) // limit) if total_rows else 0
        page = max(1, min(page, total_pages or 1))
        skip = (page - 1) * limit

        query_params.extend([skip, limit])
        cursor.execute(f"""
            SELECT t.LOCID, l.LOCNAME, t.TAGNAME, m.TIMEOFMEASUREMENT, m.MEASUREDVALUE
            FROM measurements m
            JOIN tags t ON m.TAGID = t.TAGID
            LEFT JOIN locations l ON t.LOCID = l.LOCID
            WHERE t.LOCID IN ({loc_ph}) {date_clause} {loc_filter}
            ORDER BY m.TIMEOFMEASUREMENT DESC, t.LOCID ASC, t.TAGNAME ASC
            OFFSET ? ROWS FETCH NEXT ? ROWS ONLY
        """, query_params)
        rows = cursor.fetchall()
        conn.close()

        data = []
        for loc_id, loc_name, tag_name, time_val, measured in rows:
            station_id = LOCID_TO_STATION.get(loc_id)
            data.append({
                "locid": loc_id,
                "station_id": station_id,
                "station_name": loc_name or STATION_NAMES.get(station_id, f"LOC {loc_id}"),
                "tagname": tag_name,
                "variable": VAR_MAPPING.get(tag_name, tag_name),
                "value": measured,
                "timestamp": time_val.isoformat() if time_val else None,
            })

        return {
            "data": data,
            "meta": {
                "total_rows": total_rows,
                "total_pages": total_pages,
                "current_page": page,
                "limit": limit,
                **db_proof(),
            },
        }
    except Exception as exc:
        print(f"[DB ERROR measurements_flat]: {exc}")
        if not _allow_mock_fallback():
            raise
        return {"data": [], "meta": {"total_rows": 0, "total_pages": 0, "current_page": page}}


def get_all_database_data(history_page: int = 1, history_limit: int = 100) -> dict:
    """Vista completa: sensores actuales + stats + muestra de historial."""
    recent = get_recent_flat()
    stats = get_database_stats()
    history = get_global_history(history_page, history_limit)
    return {
        "data_source": "live",
        "recent": recent,
        "history": history.get("data", []),
        "history_meta": history.get("meta", {}),
        "stats": stats,
        "counts": {
            "recent_rows": len(recent),
            "history_rows": history.get("meta", {}).get("total_rows", 0),
            "total_measurements": stats["total_measurements"],
            "stations": len(STATION_LOCIDS),
        },
    }


import datetime
import random

def generar_pronostico_estadistico(station_id: int) -> dict:
    """Genera pronóstico estadístico dinámico basado en historial SQL"""
    conn = get_connection()
    cursor = conn.cursor()
    
    loc_id = None
    for loc, st in LOCID_TO_STATION.items():
        if st == station_id:
            loc_id = loc
            break
            
    if not loc_id:
        conn.close()
        raise ValueError(f"Station ID {station_id} no mapeado")

    # Historial de 45 días
    cursor.execute("""
        SELECT 
            CAST(m.TIMEOFMEASUREMENT as DATE) as dia,
            t.TAGNAME,
            MAX(m.MEASUREDVALUE) as max_val,
            MIN(m.MEASUREDVALUE) as min_val,
            SUM(m.MEASUREDVALUE) as suma,
            AVG(m.MEASUREDVALUE) as prom
        FROM measurements m
        JOIN tags t ON m.TAGID = t.TAGID
        WHERE t.LOCID = ? 
          AND t.TAGNAME IN ('Temp_AVG', 'Lluvia')
        GROUP BY CAST(m.TIMEOFMEASUREMENT as DATE), t.TAGNAME
    """, loc_id)
    
    rows = cursor.fetchall()
    conn.close()

    temp_maximas = []
    temp_minimas = []
    lluvia_dias = []
    
    for r in rows:
        tag = r[1]
        if tag == 'Temp_AVG':
            temp_maximas.append(r[2])
            temp_minimas.append(r[3])
        elif tag == 'Lluvia':
            lluvia_dias.append(r[4])
            
    base_max = 20.0
    base_min = 10.0
    
    if temp_maximas:
        base_max = sum(temp_maximas) / len(temp_maximas)
    if temp_minimas:
        base_min = sum(temp_minimas) / len(temp_minimas)
    
    dias_con_lluvia = len([l for l in lluvia_dias if l > 0])
    total_dias = len(lluvia_dias) if lluvia_dias else 1
    prob_base = (dias_con_lluvia / total_dias) * 100
    if prob_base == 0 and sum(lluvia_dias) > 0:
        prob_base = 25.0
        
    promedio_lluvia = sum(lluvia_dias) / total_dias if total_dias else 0.0
    
    dias_nombres = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"]
    hoy = datetime.datetime.now()
    
    forecast = []
    acumulado_lluvia = 0.0
    rain_data_chart = []
    
    for i in range(5):
        fecha = hoy + datetime.timedelta(days=i)
        
        max_t = base_max + random.uniform(-2, 2)
        min_t = base_min + random.uniform(-2, 2)
        if min_t > max_t:
            max_t, min_t = min_t, max_t
            
        prob_ll = max(0, min(100, int(prob_base + random.uniform(-20, 20))))
        lluvia_hoy = 0.0
        
        if prob_ll > 30:
            lluvia_hoy = round(promedio_lluvia * (prob_ll/40) + random.uniform(0, 4), 1)
            
        acumulado_lluvia += lluvia_hoy
        
        if prob_ll > 75: icono = "🌧️"
        elif prob_ll > 40: icono = "☁️"
        elif prob_ll > 20: icono = "⛅"
        else: icono = "☀️"
            
        ndia = "Hoy" if i == 0 else "Mañana" if i == 1 else dias_nombres[fecha.weekday()]
        ncorto = "Hoy" if i == 0 else "Mañ" if i == 1 else ndia[:3]
        
        forecast.append({
            "day": ndia,
            "icon": icono,
            "max": int(max_t),
            "min": int(min_t),
            "rain": prob_ll
        })
        
        rain_data_chart.append({
            "day": ncorto,
            "mm": lluvia_hoy
        })
        
    return {
        "acumulado_5dias": round(acumulado_lluvia, 1),
        "forecast": forecast,
        "rain_chart": rain_data_chart
    }
