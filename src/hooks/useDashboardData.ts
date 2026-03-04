import { useState, useEffect, useMemo, useCallback } from 'react';
import type { Schadenskategorien, Schadensberichte, Schnellmeldung } from '@/types/app';
import { LivingAppsService } from '@/services/livingAppsService';

export function useDashboardData() {
  const [schadenskategorien, setSchadenskategorien] = useState<Schadenskategorien[]>([]);
  const [schadensberichte, setSchadensberichte] = useState<Schadensberichte[]>([]);
  const [schnellmeldung, setSchnellmeldung] = useState<Schnellmeldung[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchAll = useCallback(async () => {
    setError(null);
    try {
      const [schadenskategorienData, schadensberichteData, schnellmeldungData] = await Promise.all([
        LivingAppsService.getSchadenskategorien(),
        LivingAppsService.getSchadensberichte(),
        LivingAppsService.getSchnellmeldung(),
      ]);
      setSchadenskategorien(schadenskategorienData);
      setSchadensberichte(schadensberichteData);
      setSchnellmeldung(schnellmeldungData);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Fehler beim Laden der Daten'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const schadenskategorienMap = useMemo(() => {
    const m = new Map<string, Schadenskategorien>();
    schadenskategorien.forEach(r => m.set(r.record_id, r));
    return m;
  }, [schadenskategorien]);

  return { schadenskategorien, setSchadenskategorien, schadensberichte, setSchadensberichte, schnellmeldung, setSchnellmeldung, loading, error, fetchAll, schadenskategorienMap };
}