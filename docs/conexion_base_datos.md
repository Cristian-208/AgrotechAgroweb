# Conexión del Proyecto a la Base de Datos SQL Server (YDOC INSIGHT)

## Resumen

El **UPEC Weather Dashboard** es un sistema web que lee datos meteorológicos de la red de 6 estaciones automáticas (EMA) de la UPEC, almacenados en Microsoft SQL Server bajo el sistema legado **YDOC INSIGHT**. El backend (FastAPI + Python) se conecta en modo **solo lectura**; no modifica tablas ni registros.

**Estado de conexión (verificado):** La conexión al servidor `10.100.100.45`, base de datos `Insights`, funciona correctamente desde este entorno.

---

## Datos de acceso al servidor

| Parámetro | Valor |
|-----------|-------|
| Servidor (IP) | `10.100.100.45` |
| Puerto | `1433` (SQL Server por defecto) |
| Base de datos | `Insights` |
| Autenticación | SQL Server (usuario y contraseña) |
| Usuario | `agro14` |
| Contraseña | Configurada en `.env` (no subir al repositorio) |
| Herramienta recomendada | SQL Server Management Studio 2019 o 2022 |

> **Importante:** La IP `10.100.100.45` es de red privada. Solo es accesible desde la red de la universidad o mediante VPN. Fuera de esa red, la API usará el modo *mock fallback* automáticamente.

---

## Cómo se conecta el proyecto

### 1. Variables de entorno (`.env`)

Las credenciales viven en el archivo `.env` en la raíz del proyecto:

```env
USE_MOCK=false
DB_SERVER=10.100.100.45
DB_NAME=Insights
DB_USER=agro14
DB_PASSWORD=<tu_contraseña>
DB_PORT=1433
```

- `USE_MOCK=true` → datos simulados (sin BD).
- `USE_MOCK=false` → intenta la BD real; si falla, usa datos simulados como respaldo.

### 2. Módulo de conexión (`backend/app/services/db_service.py`)

La función `get_connection()` arma la cadena ODBC y abre la sesión:

```python
DRIVER={ODBC Driver 17 for SQL Server};
SERVER=10.100.100.45,1433;
DATABASE=Insights;
UID=agro14;
PWD=***;
Encrypt=yes;TrustServerCertificate=yes;
```

Requisito en Windows: tener instalado **ODBC Driver 17 for SQL Server**.

### 3. Flujo de datos

```
Frontend (React)  →  API FastAPI  →  db_service.py  →  SQL Server (Insights)
                              ↓ (si falla la BD)
                         mock_generator.py (datos simulados)
```

---

## Esquema de la base de datos que usa el proyecto

Patrón **EAV** (Entity-Attribute-Value): cada variable (temperatura, lluvia, viento, etc.) es un *tag* distinto.

| Tabla | Uso en el dashboard |
|-------|---------------------|
| `locations` | Estaciones (LOCID 101–106) |
| `tags` | Variables por estación (`TAGNAME`: `AvgTemp`, `Lluvia`, `VV_Mec_AVG`, etc.) |
| `recentvalues` | Última lectura por sensor → dashboard en tiempo real |
| `measurements` | Historial → gráficos y exportación CSV (modo investigador) |

### Mapeo estaciones (frontend ↔ base de datos)

| ID en la app | LOCID en BD | Estación |
|:------------:|:-----------:|----------|
| 1 | 105 | Tulcán |
| 2 | 101 | Huaca |
| 3 | 106 | Santa Martha de Cuba |
| 4 | 104 | Mira |
| 5 | 103 | La Concepción |
| 6 | 102 | Cayambe |

### Volumen de datos (auditoría)

- **172** tags activos  
- **172** registros en `recentvalues`  
- **~1.6 millones** de registros en `measurements`  

---

## Prueba de conexión

Desde la carpeta `backend`:

```bash
pip install pyodbc python-dotenv
python test_db.py
```

Salida esperada si la conexión es correcta:

```
Conectando...
Valores recientes de Lluvia:
LOCID 101 | Tiempo: ... | Valor: ...
LOCID 102 | ...
...
```

También puedes ejecutar la auditoría completa:

```bash
python audit_db.py
```

---

## Resultado de la prueba realizada

| Prueba | Resultado |
|--------|-----------|
| Conexión TCP + autenticación SQL | **OK** |
| Lectura tabla `recentvalues` + `tags` | **OK** |
| Datos de lluvia en las 6 estaciones | **OK** (LOCID 101–106) |
| Conteo de tablas principales | **OK** |

Última lectura de lluvia por estación (ejemplo de la prueba):

- HUACA (101), CAYAMBE (102), CONCEPCIÓN (103), MIRA (104): 19/05/2026  
- TULCÁN (105): 22/04/2026 (dato más antiguo en esa variable)  
- CUBA (106): 03/05/2026  

---

## Endpoints de la API que usan la BD

| Endpoint | Tabla principal |
|----------|-----------------|
| `GET /api/stations/{id}/current` | `recentvalues` + `tags` |
| `GET /api/stations/{id}/history` | `measurements` + `tags` |
| `GET /api/stations` | Metadatos + última lectura |

Con `USE_MOCK=false`, estos endpoints devuelven `data_source: "live"`. Si la BD no responde, devuelven `data_source: "mock_fallback"` sin romper la interfaz.

---

## Seguridad

- Las credenciales **nunca** van en el código fuente; solo en `.env`.
- El archivo `.env` está en `.gitignore`.
- La API solo permite método **GET** hacia el cliente; no escribe en SQL Server.
- CORS limitado a orígenes configurados en `ALLOWED_ORIGINS`.

---

## Solución de problemas

| Síntoma | Posible causa | Qué hacer |
|---------|---------------|-----------|
| `Login failed for user` | Usuario o contraseña incorrectos | Revisar `.env` |
| Timeout / no route to host | Fuera de la red UPEC | Conectar VPN o usar `USE_MOCK=true` |
| `Data source name not found` | Falta ODBC Driver 17 | Instalar desde Microsoft |
| Dashboard con datos “falsos” | BD caída o `USE_MOCK=true` | Revisar logs `[DB FAILSAFE]` y `.env` |

---

*Documento generado para el DevIAthon Reto Agrotech — UPEC Weather Dashboard.*
