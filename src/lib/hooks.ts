"use client";
import { useCallback, useEffect, useState } from "react";
import { api, apiTry, listFrom } from "./api";
import { Area, Category, isActive } from "./types";

export function useCategories(activeOnly = true) {
  const [data, setData] = useState<Category[]>([]); const [loading, setLoading] = useState(true); const [error, setError] = useState("");
  const load = useCallback(async () => {
    setLoading(true); setError("");
    try { const d = await api("/api/categories", { auth: false }); const list = listFrom(d, ["categories"]); setData(activeOnly ? list.filter(isActive) : list); }
    catch (e: any) { setError(e.message || "Failed to load categories"); }
    finally { setLoading(false); }
  }, [activeOnly]);
  useEffect(() => { load(); }, [load]);
  return { data, loading, error, reload: load };
}
export function useAreas(activeOnly = true) {
  const [data, setData] = useState<Area[]>([]); const [loading, setLoading] = useState(true); const [error, setError] = useState("");
  const load = useCallback(async () => {
    setLoading(true); setError("");
    try { const d = await apiTry(["/api/areas", "/api/service-areas"], { auth: false }); const list = listFrom(d, ["areas"]); setData(activeOnly ? list.filter(isActive) : list); }
    catch (e: any) { setError(e.message || "Failed to load areas"); }
    finally { setLoading(false); }
  }, [activeOnly]);
  useEffect(() => { load(); }, [load]);
  return { data, loading, error, reload: load };
}
export function useFetch<T>(fn: () => Promise<T>, deps: any[] = []) {
  const [data, setData] = useState<T | null>(null); const [loading, setLoading] = useState(true); const [error, setError] = useState("");
  const load = useCallback(async () => {
    setLoading(true); setError("");
    try { setData(await fn()); } catch (e: any) { setError(e.message || "Something went wrong"); }
    finally { setLoading(false); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  useEffect(() => { load(); }, [load]);
  return { data, setData, loading, error, reload: load };
}
