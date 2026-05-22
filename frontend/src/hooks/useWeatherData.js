/**
 * useWeatherData.js — Hooks de datos meteorológicos.
 *
 * Resuelve 3 problemas a la vez:
 *   1. Toggle mock/real (USE_MOCK en backend → data_source en respuesta)
 *   2. Loading y error states (DataWrapper los consume)
 *   3. Badge de fuente de datos ('mock' | 'live' | 'mock_fallback')
 *
 * Polling automático cada 30 s para simular "tiempo real".
 * En caso de error de red: conserva el último dato válido (no pantalla blanca).
 */

import { useState, useEffect, useCallback, useRef } from 'react';

const API_BASE = import.meta.env.VITE_API_URL ?? '';
const DEFAULT_REFRESH_MS = Number(import.meta.env.VITE_POLLING_INTERVAL_MS ?? 30000);

// ──────────────────────────────────────────────────────────────
// useAllStations — todas las estaciones con lectura actual
// ──────────────────────────────────────────────────────────────
export function useAllStations(refreshMs = DEFAULT_REFRESH_MS) {
  const [data, setData]           = useState(null);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState(null);
  const [dataSource, setDataSource] = useState(null); // 'mock' | 'live' | 'mock_fallback'
  const [lastUpdated, setLastUpdated] = useState(null);

  // Ref para mantener último dato válido durante errores
  const lastGoodData = useRef(null);

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/api/stations`, {
        headers: { 'Accept': 'application/json' },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
      const json = await res.json();

      lastGoodData.current = json;
      setData(json);
      setDataSource(json.data_source ?? 'unknown');
      setLastUpdated(new Date());
      setError(null);
    } catch (err) {
      setError(err.message);
      // Conservar datos anteriores — no mostrar pantalla vacía
      if (lastGoodData.current) {
        setData(lastGoodData.current);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, refreshMs);
    return () => clearInterval(interval);
  }, [fetchData, refreshMs]);

  return { data, loading, error, dataSource, lastUpdated, refetch: fetchData };
}

// ──────────────────────────────────────────────────────────────
// useStation — lectura actual de una estación específica
// ──────────────────────────────────────────────────────────────
export function useStation(stationId, refreshMs = DEFAULT_REFRESH_MS) {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);
  const lastGoodData          = useRef(null);

  const fetchData = useCallback(async () => {
    if (!stationId) return;
    try {
      const res = await fetch(`${API_BASE}/api/stations/${stationId}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      lastGoodData.current = json;
      setData(json);
      setError(null);
    } catch (err) {
      setError(err.message);
      if (lastGoodData.current) setData(lastGoodData.current);
    } finally {
      setLoading(false);
    }
  }, [stationId]);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, refreshMs);
    return () => clearInterval(interval);
  }, [fetchData, refreshMs]);

  return { data, loading, error, refetch: fetchData };
}

// ──────────────────────────────────────────────────────────────
// useStationHistory — serie temporal de una estación
// ──────────────────────────────────────────────────────────────
export function useStationHistory(stationId, hours = 24, startDate = null, endDate = null) {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  useEffect(() => {
    if (!stationId) return;
    setLoading(true);

    let url = `${API_BASE}/api/stations/${stationId}/history?hours=${hours}`
    if (startDate) url += `&start_date=${startDate}`
    if (endDate) url += `&end_date=${endDate}`

    fetch(url)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((json) => {
        setData(json.data ?? []);
        setError(null);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [stationId, hours, startDate, endDate]);

  return { data, loading, error }
}

export function useDatabaseStats() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetch(`${API_BASE}/api/data/stats`)
      .then((r) => { if (!r.ok) throw new Error('Error al cargar estadísticas'); return r.json() })
      .then((json) => { setStats(json); setError(null) })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  return { stats, loading, error }
}

export function useMeasurements(page = 1, limit = 200, startDate = null, endDate = null, locid = null) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let mounted = true
    const fetchData = async () => {
      setLoading(true)
      try {
        let url = `${API_BASE}/api/data/measurements?page=${page}&limit=${limit}`
        if (startDate) url += `&start_date=${startDate}`
        if (endDate) url += `&end_date=${endDate}`
        if (locid) url += `&locid=${locid}`
        const res = await fetch(url)
        if (!res.ok) throw new Error('Error al cargar registros de la BD')
        const json = await res.json()
        if (mounted) { setData(json); setError(null) }
      } catch (err) {
        if (mounted) setError(err.message)
      } finally {
        if (mounted) setLoading(false)
      }
    }
    fetchData()
    return () => { mounted = false }
  }, [page, limit, startDate, endDate, locid])

  return { data, loading, error }
}

export function useGlobalHistory(page = 1, limit = 100, startDate = null, endDate = null) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let mounted = true
    const fetchData = async () => {
      setLoading(true)
      try {
        let url = `${API_BASE}/api/data/history?page=${page}&limit=${limit}`
        if (startDate) url += `&start_date=${startDate}`
        if (endDate) url += `&end_date=${endDate}`
        
        const res = await fetch(url)
        if (!res.ok) throw new Error('Error al cargar datos históricos')
        const json = await res.json()
        if (mounted) {
          setData(json)
          setLoading(false)
        }
      } catch (err) {
        if (mounted) {
          setError(err.message)
          setLoading(false)
        }
      }
    }
    fetchData()
    return () => { mounted = false }
  }, [page, limit, startDate, endDate])

  return { data, loading, error }
}

export function useAllDatabaseData(page = 1, limit = 100) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let mounted = true
    const fetchData = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/data/all?page=${page}&limit=${limit}`)
        if (!res.ok) throw new Error('Error al cargar datos de la BD')
        const json = await res.json()
        if (mounted) {
          setData(json)
          setError(null)
          setLoading(false)
        }
      } catch (err) {
        if (mounted) {
          setError(err.message)
          setLoading(false)
        }
      }
    }
    fetchData()
    return () => { mounted = false }
  }, [page, limit])

  return { data, loading, error }
}


// ──────────────────────────────────────────────────────────────
// useActiveAlerts — alertas activas en todas las estaciones
// ──────────────────────────────────────────────────────────────
export function useActiveAlerts(refreshMs = DEFAULT_REFRESH_MS) {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/api/alerts/active`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      setData(json);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, refreshMs);
    return () => clearInterval(interval);
  }, [fetchData, refreshMs]);

  return { data, loading, error, refetch: fetchData };
}
