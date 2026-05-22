# Diagrama Entidad-Relación COMPLETO — Base de Datos Insights (YDOC)

**Servidor:** `10.100.100.45` · **Base de datos:** `Insights`  
**Total de tablas:** **37** (auditoría real, mayo 2026)

> SQL Server **no declara FOREIGN KEY** en esta BD. Todas las relaciones son **lógicas**, inferidas por nombres de columnas (`*ID`, `LOCID`, `TAGID`) y el modelo YDOC INSIGHT.

---

## Índice de módulos del DER

| Módulo | Tablas | Gráfico |
|--------|--------|---------|
| A. Núcleo meteorológico | 5 | [Ver Mermaid A](#módulo-a--núcleo-meteorológico-principal) |
| B. Ubicaciones y usuarios | 4 | [Ver Mermaid B](#módulo-b--ubicaciones-y-usuarios) |
| C. Comentarios | 3 | [Ver Mermaid C](#módulo-c--comentarios) |
| D. Reportes | 4 | [Ver Mermaid D](#módulo-d--reportes) |
| E. Gráficos (charts) | 4 | [Ver Mermaid E](#módulo-e--gráficos) |
| F. Configuración / DAQ | 6 | [Ver Mermaid F](#módulo-f--configuración) |
| G. Tags extendidos | 4 | [Ver Mermaid G](#módulo-g--tags-extendidos) |
| H. Mensajería y otros | 7 | [Ver Mermaid H](#módulo-h--mensajería-y-otros) |

**Exportar gráficos:** copia cada bloque `mermaid` en https://mermaid.live → Export PNG/SVG.

---

## Catálogo de las 37 tablas

| # | Tabla | Filas | Rol en YDOC |
|---|-------|------:|-------------|
| 1 | `measurements` | 1.603.818 | Histórico de mediciones (EAV) |
| 2 | `recentvalues` | 172 | Valor actual por tag |
| 3 | `tags` | 172 | Definición de variables/sensores |
| 4 | `comments` | 104 | Comentarios por ubicación |
| 5 | `accesslog` | 39 | Registro de accesos |
| 6 | `params` | 15 | Parámetros del sistema |
| 7 | `locations` | 7 | Estaciones / nodos |
| 8 | `DigitalAssets` | 6 | Activos digitales por ubicación |
| 9 | `sysdiagrams` | 1 | Diagramas internos SQL Server |
| 10 | `users` | 1 | Usuarios del sistema |
| 11–37 | *(ver tabla vacías abajo)* | 0 | Estructura YDOC (sin datos aún) |

**Tablas con 0 filas** (estructura lista, sin registros):  
`tagcomments`, `recentcomments`, `displayunits`, `InputTags`, `locationusers`, `reporthosts`, `reportparams`, `reportqueries`, `reports`, `SetpointTags`, `activitylog`, `chartparams`, `chartqueries`, `charts`, `chartseries`, `conversiontableitems`, `conversiontables`, `DAQRecognizers`, `DAQUnits`, `DataEditorTags`, `DensityTags`, `messengerhistory`, `messengermessages`, `messengerpropertiesa`, `messengerpropertiesb`, `nametableitems`, `nametables`, `originalvalues`

---

## Mapa general de relaciones (todas las tablas)

```
                         ┌─────────────┐
                         │   users     │
                         └──────┬──────┘
                ROOTLOCID        │ USERID
                    ┌────────────┼────────────┐
                    ▼            ▼            ▼
             ┌──────────┐  accesslog   locationusers
             │locations │◄─────────────────────────┐
             └────┬─────┘                          │
       PARENTLOCID│ LOCID                         │
                  ├──────────► tags ◄─────────────┤
                  │              │ TAGID          │
                  │    ┌─────────┼─────────┐      │
                  │    ▼         ▼         ▼      │
                  │ recentvalues measurements   │
                  │              │ originalvalues
                  │    ┌─────────┴─────────┐    │
                  │    ▼                   ▼    │
                  │ tagcomments      InputTags  │
                  │ recentcomments  SetpointTags│
                  │              DataEditorTags │
                  │              DensityTags    │
                  ├─► comments                  │
                  ├─► DigitalAssets             │
                  ├─► charts ──► chartseries    │
                  │         └──► chartparams   │
                  │         └──► chartqueries  │
                  ├─► reports ──► reportparams │
                  │         └──► reportqueries│
                  │         └──► reporthosts  │
                  └─► DAQUnits (DAQID)          │
        tags ──► nametables / conversiontables  │
              └──► nametableitems / conversiontableitems
```

---

## Tabla maestra de relaciones (37 tablas)

| # | Tabla origen | Columna | → | Tabla destino | Columna | Card. |
|---|--------------|---------|---|---------------|---------|-------|
| 1 | `locations` | LOCID | → | `tags` | LOCID | 1:N |
| 2 | `locations` | PARENTLOCID | → | `locations` | LOCID | 1:N |
| 3 | `locations` | DAQID | → | `DAQUnits` | DAQID | N:1 |
| 4 | `tags` | TAGID | → | `recentvalues` | TAGID | 1:1 |
| 5 | `tags` | TAGID | → | `measurements` | TAGID | 1:N |
| 6 | `tags` | TAGID | → | `originalvalues` | TAGID | 1:N |
| 7 | `tags` | TAGID | → | `tagcomments` | TAGID | 1:N |
| 8 | `tags` | TAGID | → | `recentcomments` | TAGID | 1:N |
| 9 | `tags` | PARID | → | `tags` | TAGID | 1:N |
| 10 | `tags` | NAMETABLEID | → | `nametables` | NAMETABLEID | N:1 |
| 11 | `tags` | CNVTABLEID | → | `conversiontables` | CNVTABLEID | N:1 |
| 12 | `locations` | LOCID | → | `comments` | LOCID | 1:N |
| 13 | `locations` | LOCID | → | `DigitalAssets` | LOCID | 1:N |
| 14 | `locations` | LOCID | → | `charts` | LOCID | 1:N |
| 15 | `locations` | LOCID | → | `reports` | LOCID | 1:N |
| 16 | `locations` | LOCID | → | `locationusers` | LOCID | 1:N |
| 17 | `users` | USERID | → | `accesslog` | USERID | 1:N |
| 18 | `users` | USERID | → | `locationusers` | USERID | 1:N |
| 19 | `users` | ROOTLOCID | → | `locations` | LOCID | N:1 |
| 20 | `charts` | CHARTID | → | `chartseries` | CHARTID | 1:N |
| 21 | `charts` | CHARTID | → | `chartparams` | CHARTID | 1:N |
| 22 | `charts` | CHARTID | → | `chartqueries` | CHARTID | 1:N |
| 23 | `reports` | REPORTID | → | `reportparams` | REPORTID | 1:N |
| 24 | `reports` | REPORTID | → | `reportqueries` | REPORTID | 1:N |
| 25 | `reports` | HOSTID | → | `reporthosts` | HOSTID | N:1 |
| 26 | `nametables` | NAMETABLEID | → | `nametableitems` | NAMETABLEID | 1:N |
| 27 | `conversiontables` | CNVTABLEID | → | `conversiontableitems` | CNVTABLEID | 1:N |
| 28 | `nametableitems` | CNVTABLEID | → | `conversiontables` | CNVTABLEID | N:1 |
| 29 | `tags` | TAGID | → | `InputTags` | TAGID | 1:N |
| 30 | `tags` | TAGID | → | `InputTags` | INPUTTAGID | 1:N |
| 31 | `tags` | TAGID | → | `SetpointTags` | TAGID | 1:N |
| 32 | `tags` | TAGID | → | `SetpointTags` | SETPOINTTAGID | 1:N |
| 33 | `tags` | TAGID | → | `DataEditorTags` | TAGID | 1:N |
| 34 | `tags` | TAGID | → | `DensityTags` | PRODUCTTAGID | 1:N |
| 35 | `tags` | TAGID | → | `DensityTags` | DENSITYTAGID | 1:N |
| 36 | `params` | PARID | → | *(varias)* | PARID | N:1 |
| 37 | `displayunits` | PARID | → | `params` | PARID | N:1 |

---

## Módulo A — Núcleo meteorológico (principal)

*Usado por el Dashboard UPEC.*

```mermaid
erDiagram
    locations ||--o{ tags : "LOCID"
    locations ||--o{ locations : "PARENTLOCID"
    tags ||--|| recentvalues : "TAGID"
    tags ||--o{ measurements : "TAGID"
    tags ||--o{ originalvalues : "TAGID"
    tags ||--o{ tags : "PARID"

    locations {
        int LOCID PK
        int PARENTLOCID FK
        int DAQID FK
        varchar LOCNAME
    }
    tags {
        int TAGID PK
        int LOCID FK
        int PARID FK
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
    originalvalues {
        int TAGID FK
        datetime TIMEOFMEASUREMENT
        float MEASUREDVALUE
    }
```

---

## Módulo B — Ubicaciones y usuarios

```mermaid
erDiagram
    users ||--o{ accesslog : "USERID"
    users ||--o{ locationusers : "USERID"
    users }o--|| locations : "ROOTLOCID"
    locations ||--o{ locationusers : "LOCID"

    users {
        int USERID PK
        int ROOTLOCID FK
    }
    accesslog {
        int USERID FK
    }
    locationusers {
        int LOCID FK
        int USERID FK
    }
    locations {
        int LOCID PK
    }
```

---

## Módulo C — Comentarios

```mermaid
erDiagram
    locations ||--o{ comments : "LOCID"
    tags ||--o{ tagcomments : "TAGID"
    tags ||--o{ recentcomments : "TAGID"

    locations { int LOCID PK }
    tags { int TAGID PK }
    comments { int LOCID FK }
    tagcomments { int TAGID FK }
    recentcomments { int TAGID FK }
```

---

## Módulo D — Reportes

```mermaid
erDiagram
    locations ||--o{ reports : "LOCID"
    reports ||--o{ reportparams : "REPORTID"
    reports ||--o{ reportqueries : "REPORTID"
    reporthosts ||--o{ reports : "HOSTID"

    reports {
        int REPORTID PK
        int LOCID FK
        int HOSTID FK
    }
    reportparams { int REPORTID FK }
    reportqueries { int REPORTID FK }
    reporthosts { int HOSTID PK }
```

---

## Módulo E — Gráficos

```mermaid
erDiagram
    locations ||--o{ charts : "LOCID"
    charts ||--o{ chartseries : "CHARTID"
    charts ||--o{ chartparams : "CHARTID"
    charts ||--o{ chartqueries : "CHARTID"

    charts {
        int CHARTID PK
        int LOCID FK
    }
    chartseries { int CHARTID FK }
    chartparams { int CHARTID FK }
    chartqueries { int CHARTID FK }
```

---

## Módulo F — Configuración

```mermaid
erDiagram
    locations }o--|| DAQUnits : "DAQID"
    tags }o--|| nametables : "NAMETABLEID"
    tags }o--|| conversiontables : "CNVTABLEID"
    nametables ||--o{ nametableitems : "NAMETABLEID"
    conversiontables ||--o{ conversiontableitems : "CNVTABLEID"
    nametableitems }o--|| conversiontables : "CNVTABLEID"

    DAQUnits { int DAQID PK }
    nametables { int NAMETABLEID PK }
    nametableitems { int NAMETABLEID FK }
    conversiontables { int CNVTABLEID PK }
    conversiontableitems { int CNVTABLEID FK }
    tags { int TAGID PK }
    locations { int LOCID PK }
```

---

## Módulo G — Tags extendidos

```mermaid
erDiagram
    tags ||--o{ InputTags : "TAGID_INPUTTAGID"
    tags ||--o{ SetpointTags : "TAGID_SETPOINT"
    tags ||--o{ DataEditorTags : "TAGID"
    tags ||--o{ DensityTags : "PRODUCT_DENSITY"

    tags { int TAGID PK }
    InputTags { int TAGID FK int INPUTTAGID FK }
    SetpointTags { int TAGID FK int SETPOINTTAGID FK }
    DataEditorTags { int TAGID FK int DATAEDITORID }
    DensityTags { int PRODUCTTAGID FK int DENSITYTAGID FK }
```

---

## Módulo H — Mensajería y otros

```mermaid
erDiagram
    locations ||--o{ DigitalAssets : "LOCID"
    params ||--o{ displayunits : "PARID"

    DigitalAssets {
        int ASSETID PK
        int LOCID FK
        int LINKID
    }
    params { int PARID PK }
    displayunits { int PARID FK }
    messengermessages { int MsgReviserID }
    messengerhistory { int MsgRecipientID }
    activitylog { int ACTIVITYITEMID }
    sysdiagrams { int diagram_id PK }
```

---

## Cómo exportar el gráfico ER completo

1. Abre **https://mermaid.live**
2. Copia el bloque Mermaid del módulo que necesites (o varios, uno por página).
3. Menú **Actions → Export PNG/SVG/PDF**.
4. Para un **informe único**, pega los módulos A–H en diapositivas o Word.

**Archivo SQL con JOINs:** `docs/sql_joins_referencia.sql`  
**Código de relaciones:** `backend/app/models/db_schema.py`

---

## Relación con el Dashboard UPEC

El dashboard solo **consulta** el Módulo A (`locations`, `tags`, `recentvalues`, `measurements`).  
Las demás tablas pertenecen al sistema YDOC completo y quedan documentadas aquí para el **DER integral** de la base `Insights`.
