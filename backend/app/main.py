"""
main.py — API principal del Dashboard Meteorológico UPEC.

Características de seguridad implementadas:
  - Rate limiting (slowapi): 60 req/min en endpoints públicos
  - CORS restringido a orígenes configurados en .env
  - Solo método GET en endpoints públicos (no POST/PUT/DELETE)
  - Credenciales de BD solo en .env, nunca en código
  - Endpoint admin protegido con API Key
  - Failsafe automático a mock_data si la BD falla
"""
import os
import io
import csv
from datetime import datetime

from fastapi import FastAPI, HTTPException, Request, Security
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from fastapi.security import APIKeyHeader
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from dotenv import load_dotenv
from pathlib import Path

# Cargar .env de la raíz del proyecto y luego backend/.env
_ROOT_ENV = Path(__file__).resolve().parents[2] / ".env"
load_dotenv(_ROOT_ENV)
load_dotenv()

# ──────────────────────────────────────────────────────────────
# CONFIGURACIÓN
# ──────────────────────────────────────────────────────────────
USE_MOCK = os.getenv("USE_MOCK", "false").lower() == "true"
ALLOW_MOCK_FALLBACK = os.getenv("ALLOW_MOCK_FALLBACK", "false").lower() == "true"
ALLOWED_ORIGINS = os.getenv(
    "ALLOWED_ORIGINS",
    "http://localhost:5173,http://localhost:3000"
).split(",")
API_KEY = os.getenv("DASHBOARD_API_KEY", "")

# ──────────────────────────────────────────────────────────────
# APP
# ──────────────────────────────────────────────────────────────
limiter = Limiter(key_func=get_remote_address)

app = FastAPI(
    title="UPEC Meteorological API",
    description=(
        "Dashboard Meteorológico de la Red de Estaciones UPEC — "
        "DevIAthon 2026 Agrotech"
    ),
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
)

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET"],   # Solo lectura — la BD de UPEC no se modifica
    allow_headers=["*"],
)

api_key_header = APIKeyHeader(name="X-API-Key", auto_error=False)


# ──────────────────────────────────────────────────────────────
# HELPERS
# ──────────────────────────────────────────────────────────────
def _get_reading(station_id: int) -> dict:
    """
    Obtiene la lectura actual de una estación.
    Usa mock o BD real según USE_MOCK.
    Fallback automático a mock si la BD real falla.
    """
    if USE_MOCK:
        from app.services.mock_generator import generar_lectura_actual
        return generar_lectura_actual(station_id)
    else:
        from app.services.db_service import get_latest_reading
        return get_latest_reading(station_id)   # ya tiene failsafe interno


def _get_history(station_id: int, horas: int, start_date: str = None, end_date: str = None) -> list:
    if USE_MOCK:
        from app.services.mock_generator import generar_serie_historica
        return generar_serie_historica(station_id, horas)
    else:
        from app.services.db_service import get_history
        return get_history(station_id, horas, start_date, end_date)


# ──────────────────────────────────────────────────────────────
# ENDPOINTS PÚBLICOS
# ──────────────────────────────────────────────────────────────
@app.get("/health", tags=["Sistema"])
def health():
    """Verificación de estado del servidor."""
    return {
        "status": "ok",
        "mode": "mock" if USE_MOCK else "live",
        "timestamp": datetime.now().isoformat(),
    }


@app.get("/api/stations", tags=["Estaciones"])
@limiter.limit("60/minute")
def get_all_stations(request: Request):
    """
    Todas las estaciones con su lectura más reciente, alertas y métricas derivadas.
    Se actualiza cada vez que se llama — el frontend hace polling cada 30 s.
    """
    stations = []
    for sid in range(1, 7):
        try:
            data = _get_reading(sid)
        except Exception as exc:
            print(f"[ERROR] estación {sid}: {exc}")
            if ALLOW_MOCK_FALLBACK and not USE_MOCK:
                from app.services.mock_generator import generar_lectura_actual
                data = generar_lectura_actual(sid)
                data["data_source"] = "mock_fallback"
            elif ALLOW_MOCK_FALLBACK and USE_MOCK:
                from app.services.mock_generator import generar_lectura_actual
                data = generar_lectura_actual(sid)
                data["data_source"] = "mock"
            else:
                from app.services.db_service import STATION_NAMES
                data = {
                    "station_id": sid,
                    "station_name": STATION_NAMES.get(sid, f"Estación {sid}"),
                    "data_source": "error",
                    "error": str(exc),
                }
        stations.append(data)

    return {
        "stations":           stations,
        "total_alertas":      sum(1 for s in stations if s.get("alerta_activa")),
        "data_source":        "mock" if USE_MOCK else "live",
        "timestamp":          datetime.now().isoformat(),
    }


@app.get("/api/stations/{station_id}", tags=["Estaciones"])
@limiter.limit("60/minute")
def get_station(request: Request, station_id: int):
    """Lectura actual de una estación específica."""
    if station_id not in range(1, 7):
        raise HTTPException(status_code=404, detail="Estación no encontrada")
    return _get_reading(station_id)


@app.get("/api/stations/{station_id}/forecast", tags=["Pronóstico"])
def get_station_forecast(station_id: int):
    """Pronóstico estadístico para una estación específica."""
    try:
        from app.services.db_service import generar_pronostico_estadistico
        return generar_pronostico_estadistico(station_id)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/stations/{station_id}/history", tags=["Historial"])
@limiter.limit("30/minute")
def get_history(
    request: Request,
    station_id: int,
    hours: int = 24,
    start_date: str = None,
    end_date: str = None
):
    """
    Historial de una estación.
    Máximo: 168 horas (7 días) si no hay filtro de fecha.
    """
    if station_id not in range(1, 7):
        raise HTTPException(status_code=404, detail="Estación no encontrada")
    if not start_date and not end_date:
        hours = min(max(hours, 1), 168)
    data = _get_history(station_id, hours, start_date, end_date)
    return {"station_id": station_id, "hours": hours, "start_date": start_date, "end_date": end_date, "data": data}


@app.get("/api/data/stats", tags=["Datos"])
@limiter.limit("30/minute")
def get_data_stats(request: Request):
    """Totales de la BD Insights (~1.6M measurements + rango de fechas)."""
    from app.services import db_service
    if USE_MOCK:
        raise HTTPException(503, "USE_MOCK=true — desactivar para datos reales")
    return db_service.get_database_stats()


@app.get("/api/data/measurements", tags=["Datos"])
@limiter.limit("60/minute")
def get_measurements(
    request: Request,
    page: int = 1,
    limit: int = 200,
    start_date: str = None,
    end_date: str = None,
    locid: int = None,
):
    """
    Todos los registros crudos de measurements (EAV).
    Paginación obligatoria — 1.6M+ filas en BD.
    """
    from app.services import db_service
    if USE_MOCK:
        raise HTTPException(503, "USE_MOCK=true — desactivar para datos reales")
    page = max(1, page)
    limit = min(max(limit, 50), 500)
    return db_service.get_measurements_flat(page, limit, start_date, end_date, locid)


@app.get("/api/data/all", tags=["Datos"])
@limiter.limit("20/minute")
def get_all_data(request: Request, page: int = 1, limit: int = 100):
    """Resumen: stats + sensores actuales + muestra de historial pivoteado."""
    from app.services import db_service
    limit = min(max(limit, 1), 500)
    return db_service.get_all_database_data(page, limit)


@app.get("/api/data/history", tags=["Datos"])
@limiter.limit("30/minute")
def global_history(
    request: Request,
    page: int = 1,
    limit: int = 100,
    start_date: str = None,
    end_date: str = None,
):
    """Historial pivoteado por instante (agrupado por fecha/estación)."""
    from app.services import db_service
    limit = min(max(limit, 1), 500)
    page = max(1, page)
    return db_service.get_global_history(page, limit, start_date, end_date)


@app.get("/api/stations/{station_id}/history/export", tags=["Exportación"])
@limiter.limit("10/minute")
def export_history_csv(
    request: Request,
    station_id: int,
    hours: int = 24,
    start_date: str = None,
    end_date: str = None
):
    """
    Exporta el historial de una estación en CSV.
    Endpoint para investigadores y estudiantes de UPEC.
    """
    if station_id not in range(1, 7):
        raise HTTPException(status_code=404, detail="Estación no encontrada")
    if not start_date and not end_date:
        hours = min(max(hours, 1), 168)
    data = _get_history(station_id, hours, start_date, end_date)

    if not data:
        raise HTTPException(status_code=404, detail="Sin datos para exportar")

    output = io.StringIO()
    writer = csv.DictWriter(output, fieldnames=data[0].keys())
    writer.writeheader()
    writer.writerows(data)
    output.seek(0)

    filename = f"upec_station_{station_id}_{start_date}.csv" if start_date else f"upec_station_{station_id}_{hours}h.csv"
    return StreamingResponse(
        io.BytesIO(output.getvalue().encode("utf-8")),
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename={filename}"},
    )


@app.get("/api/alerts/active", tags=["Alertas"])
@limiter.limit("60/minute")
def get_active_alerts(request: Request):
    """Todas las alertas activas en las 6 estaciones."""
    todas = []
    for sid in range(1, 7):
        try:
            data = _get_reading(sid)
            for alerta in data.get("alertas", []):
                alerta["station_id"]   = sid
                alerta["station_name"] = data.get("station_name", f"Estación {sid}")
                todas.append(alerta)
        except Exception:
            pass

    return {
        "alertas":   todas,
        "total":     len(todas),
        "timestamp": datetime.now().isoformat(),
    }


# ──────────────────────────────────────────────────────────────
# ENDPOINT ADMIN (PROTEGIDO)
# ──────────────────────────────────────────────────────────────
@app.get("/api/admin/status", tags=["Admin"])
def admin_status(
    request: Request,
    api_key: str = Security(api_key_header),
):
    """
    Estado del sistema — solo para administradores UPEC.
    Requiere header: X-API-Key: <valor de DASHBOARD_API_KEY en .env>
    """
    if not API_KEY or api_key != API_KEY:
        raise HTTPException(status_code=403, detail="API Key inválida o ausente")

    return {
        "status":          "operational",
        "mode":            "mock" if USE_MOCK else "live",
        "stations_count":  6,
        "api_version":     "1.0.0",
        "timestamp":       datetime.now().isoformat(),
    }
