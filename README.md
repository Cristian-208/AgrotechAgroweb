# ⛅ UPEC Weather Dashboard — Reto Agrotech

![Dashboard Preview](https://img.shields.io/badge/Status-Hackathon_Ready-success) ![React](https://img.shields.io/badge/React-18.3-blue) ![FastAPI](https://img.shields.io/badge/FastAPI-0.100-009688) ![SQL Server](https://img.shields.io/badge/SQL_Server-YDOC-cc292b)

Sistema integral para la visualización, monitoreo agronómico y análisis histórico de la **Red de 6 Estaciones Meteorológicas Automáticas (EMA)** de la Universidad Politécnica Estatal del Carchi (UPEC).

Desarrollado para el **DevIAthon Reto Categoría Agrotech**, solucionando el problema de la dependencia de software cerrado (YDOC INSIGHT) y liberando los datos para la toma de decisiones agrícolas.

---

## 🌟 Características Principales

1. **Dashboard en Tiempo Real:** 
   Monitoreo centralizado de las 6 estaciones con un mapa interactivo (Leaflet), y tarjetas de resumen con actualización instantánea (polling configurable).
2. **Sistema de Alertas Tempranas (Agrotech):**
   Cálculo algorítmico de **Punto de Rocío**, **Riesgo de Helada** y **Evapotranspiración (ET₀)** utilizando ecuaciones estándar de la FAO.
3. **Múltiples Perfiles de Usuario:**
   * 🧑‍🌾 **Modo Agricultor:** Interfaz ultra-simplificada ("semáforos") diseñada para la toma de decisiones en campo con recomendaciones directas (ej. "Riesgo de hongos", "Necesidad de riego").
   * 🔬 **Modo Investigador:** Herramienta de visualización de series temporales históricas con opción de exportación a CSV para análisis en Python/R/Excel.
4. **Resiliencia Extrema (Failsafe Mode):**
   Si la base de datos SQL Server de la universidad se cae o la red falla, la API entra automáticamente en modo `mock_fallback`, garantizando que la aplicación web nunca lance una "pantalla en blanco" durante una crisis.

---

## 🏗️ Arquitectura del Sistema

El proyecto utiliza una arquitectura de microservicios desacoplada.

*   **Frontend:** React + Vite, implementando un diseño *glassmorphism* moderno, con enrutamiento reactivo (React Router) y visualización de datos de alto rendimiento (Recharts).
*   **Backend:** FastAPI (Python), ofreciendo endpoints ultrarrápidos, CORS configurado, y un motor analítico (pandas/numpy).
*   **Conexión a BD:** `pyodbc` con ODBC Driver 17. Conecta a la base de datos propietaria `Insights` (YDOC), superando el complejo patrón *EAV (Entity-Attribute-Value)* de la tabla `measurements`.

---

## 🚀 Despliegue Rápido (Docker)

El sistema completo puede levantarse con un solo comando utilizando Docker Compose.

```bash
# 1. Clonar el repositorio y entrar a la carpeta
# 2. Configurar variables de entorno
cp .env.template .env
# (Edita el archivo .env con las credenciales de SQL Server)

# 3. Levantar los contenedores
docker-compose up -d --build
```
*   Frontend disponible en: `http://localhost:5173`
*   Backend API disponible en: `http://localhost:8000`
*   Swagger UI (Documentación API): `http://localhost:8000/docs`

---

## 📊 Diagrama Entidad-Relación (Base de Datos YDOC)

Documentación detallada con relaciones y JOINs SQL: [docs/diagrama_entidad_relacion.md](docs/diagrama_entidad_relacion.md)

El sistema lee de la estructura heredada YDOC INSIGHT de forma eficiente. Las tablas clave integradas son:

*   `locations`: (LOCID = 101-106) Representa las estaciones de la red.
*   `tags`: Mapeo de variables (ej. Temperatura, Humedad, VV_Mec_AVG) asociadas a cada estación.
*   `recentvalues`: Tabla rápida (cache) consultada para el Dashboard en Tiempo Real.
*   `measurements`: Tabla transaccional (millones de registros pivotados) consultada para el Modo Investigador y exportación CSV.

---

## 🛠️ Stack Tecnológico

*   **Frontend UI:** React 18, Vite, CSS Modules (Vanilla CSS)
*   **Librerías UI:** Recharts (Series Temporales), React-Leaflet (Mapas CartoDB)
*   **Backend API:** FastAPI, Uvicorn, Python 3.11
*   **Data Science:** NumPy, Pandas (para agrupación de la tabla EAV de SQL)
*   **Persistencia:** Microsoft SQL Server (YDOC INSIGHT)

---
*Hecho con ☕ para revolucionar la agricultura en el Carchi.*
