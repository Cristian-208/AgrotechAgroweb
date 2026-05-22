# Arquitectura y Base de Datos - UPEC Dashboard

## Arquitectura del Sistema

El sistema sigue una arquitectura moderna, desacoplada y resiliente, diseñada para asegurar un funcionamiento ininterrumpido (Failsafe) incluso ante caídas de la base de datos central de la UPEC.

```mermaid
graph TD
    %% Nodos
    User[👨‍🌾 Usuarios Finales\n(Navegador)]
    React[⚛️ Frontend React\n(Vite + Recharts)]
    FastAPI[🚀 Backend FastAPI\n(Python)]
    DB[(🗄️ SQL Server\nYDOC INSIGHT)]
    Mock[⚙️ Mock Generator\n(Fallback System)]
    Nginx[🌐 Nginx\n(Reverse Proxy)]

    %% Conexiones
    User <-->|HTTP/HTTPS| Nginx
    Nginx <-->|Proxy Pass| React
    React <-->|REST API\nJSON| FastAPI
    
    FastAPI -- "A) Intenta conexión" --> DB
    FastAPI -. "B) Si DB falla" .-> Mock
    
    %% Estilos
    classDef react fill:#00d8ff,color:black,stroke:#00a3cc;
    classDef fastapi fill:#009688,color:white,stroke:#007369;
    classDef db fill:#cc292b,color:white,stroke:#991f20;
    
    class React react;
    class FastAPI,Mock fastapi;
    class DB db;
```

## Diagrama Entidad-Relación (YDOC)

El sistema lee de la base de datos legada YDOC Insight (patrón **EAV**).  
Documentación completa: [diagrama_entidad_relacion.md](./diagrama_entidad_relacion.md) · SQL: [sql_joins_referencia.sql](./sql_joins_referencia.sql)

> Las relaciones son **lógicas** (JOIN en código); SQL Server no declara FOREIGN KEY en estas tablas.

```mermaid
erDiagram
    locations ||--o{ tags : "LOCID 1:N"
    locations ||--o{ locations : "PARENTLOCID jerarquía"
    tags ||--|| recentvalues : "TAGID 1:1"
    tags ||--o{ measurements : "TAGID 1:N"

    locations {
        int LOCID PK
        int PARENTLOCID FK
        varchar LOCNAME
        varchar LOCCODE
    }

    tags {
        int TAGID PK
        int LOCID FK
        varchar TAGNAME
    }

    recentvalues {
        int TAGID PK_FK
        datetime TIMEOFMEASUREMENT
        float MEASUREDVALUE
    }

    measurements {
        int TAGID PK_FK
        datetime TIMEOFMEASUREMENT PK
        float MEASUREDVALUE
    }
```

| Relación | Cardinalidad | JOIN en código |
|----------|--------------|----------------|
| locations → tags | 1:N | `tags.LOCID = locations.LOCID` |
| tags → recentvalues | 1:1 | `recentvalues.TAGID = tags.TAGID` |
| tags → measurements | 1:N | `measurements.TAGID = tags.TAGID` |
| locations → locations | 1:N | `child.PARENTLOCID = parent.LOCID` |

> [!TIP]
> **Optimización Implementada:**
> Para el endpoint histórico (`/api/stations/{id}/history`), el backend realiza un proceso de "Pivoteo Dinámico" (Pivot Table) en memoria utilizando Python. Agrupa los miles de registros EAV por `TIMEOFMEASUREMENT` para devolver objetos JSON consolidados (ej. un solo objeto con temperatura, humedad y lluvia para una misma hora), que es el formato ideal que requiere la librería gráfica `Recharts` en el frontend.
