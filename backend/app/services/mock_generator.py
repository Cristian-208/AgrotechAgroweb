"""
mock_generator.py — Generador de datos meteorológicos sintéticos.

Genera lecturas con ciclo diurno realista basado en los perfiles
climáticos de cada estación de la red UPEC (altitud, temperatura base, etc.).

USO:
  - Modo USE_MOCK=true  → datos de este módulo
  - Si USE_MOCK=false y la BD falla → este módulo actúa como failsafe
"""
import numpy as np
from datetime import datetime, timedelta
from typing import List, Dict

from app.services.calculations import (
    punto_de_rocio,
    riesgo_helada,
    calcular_et0,
    recomendacion_riego,
    generar_alertas,
    calcular_probabilidad_lluvia,
    calcular_horas_luz,
    calcular_decisiones_agricolas,
    sanitizar_valor,
)

# Perfiles climáticos por estación — basados en climatología real del Carchi
STATION_PROFILES: Dict[int, dict] = {
    1: {
        "name": "Tulcán",
        "alt": 2960,
        "temp_base": 11.0,   # Temperatura media anual aproximada (°C)
        "temp_amp":   7.0,   # Amplitud del ciclo diurno (°C)
        "hr_base":   78,     # Humedad relativa base (%)
    },
    2: {
        "name": "Huaca",
        "alt": 2950,
        "temp_base": 12.0,
        "temp_amp":   6.0,
        "hr_base":   76,
    },
    3: {
        "name": "Santa Martha de Cuba",
        "alt": 1900,
        "temp_base": 16.5,
        "temp_amp":   8.0,
        "hr_base":   72,
    },
    4: {
        "name": "Mira",
        "alt": 2400,
        "temp_base": 17.0,
        "temp_amp":   9.0,
        "hr_base":   68,
    },
    5: {
        "name": "La Concepción",
        "alt": 1460,
        "temp_base": 22.0,
        "temp_amp":  10.0,
        "hr_base":   65,
    },
    6: {
        "name": "Cayambe",
        "alt": 2800,
        "temp_base": 13.0,
        "temp_amp":   7.0,
        "hr_base":   75,
    },
}


def _raw_reading(station_id: int, hora: int) -> dict:
    """
    Genera una lectura cruda con variación horaria realista.
    Ciclo diurno: mínimo a las 6 AM, máximo a las 14 h.
    """
    p = STATION_PROFILES[station_id]

    # Factor diurno: seno entre 6 AM y 18 PM, ligeramente negativo de noche
    if 6 <= hora <= 18:
        factor = np.sin(np.pi * (hora - 6) / 12)
    else:
        factor = -0.3

    temp     = p["temp_base"] + p["temp_amp"] * factor + np.random.normal(0, 0.3)
    humedad  = float(np.clip(
        p["hr_base"] - factor * 8 + np.random.normal(0, 2), 20, 100
    ))
    radiacion = float(
        max(0, 850 * np.sin(np.pi * hora / 12) + np.random.normal(0, 30))
    ) if 6 <= hora <= 18 else 0.0
    viento_ms = float(max(0, np.random.weibull(2) * 2.5))

    # Presión barométrica — decrece con la altitud (~12 hPa/100m)
    presion = 1013.25 - p["alt"] * 0.1198 + np.random.normal(0, 0.5)

    return {
        "temperatura":         sanitizar_valor("temperatura",      round(temp, 1)),
        "humedad":             sanitizar_valor("humedad",           round(humedad, 1)),
        "lluvia":              sanitizar_valor("lluvia",            round(float(max(0, np.random.exponential(0.3))), 1)),
        "velocidad_viento":    sanitizar_valor("velocidad_viento",  round(viento_ms, 1)),
        "velocidad_viento_kmh": round(viento_ms * 3.6, 1),
        "direccion_viento":    sanitizar_valor("direccion_viento",  round(float(np.random.uniform(0, 360)))),
        "radiacion_solar":     sanitizar_valor("radiacion_solar",   round(radiacion, 1)),
        "presion":             sanitizar_valor("presion",           round(presion, 1)),
    }


def generar_lectura_actual(station_id: int) -> dict:
    """
    Lectura completa del momento actual con todas las métricas derivadas.
    Incluye: punto de rocío, ET₀, recomendación de riego,
             riesgo de helada y alertas agronómicas.
    """
    if station_id not in STATION_PROFILES:
        raise ValueError(f"station_id {station_id} no válido (rango 1-6)")

    hora = datetime.now().hour
    raw  = _raw_reading(station_id, hora)

    temp    = raw["temperatura"] or 15.0
    hum     = raw["humedad"]     or 70.0
    lluvia  = raw["lluvia"] or 0.0
    rad     = raw["radiacion_solar"] or 0.0
    viento  = raw["velocidad_viento"] or 0.0

    pd_val = punto_de_rocio(temp, hum)
    riesgo = riesgo_helada(temp, pd_val)
    et0 = calcular_et0(temp, temp + 5, temp - 3, rad)
    riego = recomendacion_riego(et0, lluvia)

    prob_lluvia = calcular_probabilidad_lluvia(hum, temp, lluvia)
    horas_luz   = calcular_horas_luz(rad)
    decisiones  = calcular_decisiones_agricolas(viento, lluvia, prob_lluvia, hum, temp)

    raw_data = {
        "temperatura": temp,
        "humedad": hum,
        "lluvia": lluvia,
        "velocidad_viento": viento,
        "radiacion_solar": rad
    }
    alertas = generar_alertas(raw_data)

    return {
        "station_id":           station_id,
        "station_name":         STATION_PROFILES[station_id]["name"],
        "timestamp":            datetime.now().isoformat(),
        "data_source":          "mock",
        
        "temperatura": temp,
        "humedad": hum,
        "lluvia": lluvia,
        "velocidad_viento": viento,
        "radiacion_solar": rad,
        "direccion_viento": float(random.randint(0, 360)),
        "probabilidad_lluvia": prob_lluvia,
        "horas_luz": horas_luz,
        "decisiones_agricolas": decisiones,
        
        "punto_de_rocio":       pd_val,
        "et0_mmdia":            et0,
        "riego":                riego,
        "riesgo_helada":        riesgo,
        "alertas":              alertas,
        "alerta_activa":        any(
            a["nivel"] in ("CRITICO", "ALTO") for a in alertas
        ),
    }


def generar_serie_historica(station_id: int, horas: int = 48) -> List[dict]:
    """
    Serie temporal con variación realista para los gráficos de historial.
    Genera `horas` registros con resolución de 1 lectura/hora.
    """
    if station_id not in STATION_PROFILES:
        raise ValueError(f"station_id {station_id} no válido")

    ahora = datetime.now()
    serie = []

    for h in range(horas, 0, -1):
        ts  = ahora - timedelta(hours=h)
        raw = _raw_reading(station_id, ts.hour)
        pd_val = punto_de_rocio(
            raw["temperatura"] or 15.0,
            raw["humedad"] or 70.0,
        )
        serie.append({
            "timestamp":      ts.isoformat(),
            **raw,
            "punto_de_rocio": pd_val,
        })

    return serie
