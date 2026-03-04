import type { EnrichedSchadensberichte, EnrichedSchnellmeldung } from '@/types/enriched';
import type { Schadensberichte, Schadenskategorien, Schnellmeldung } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function resolveDisplay(url: string | undefined, map: Map<string, any>, ...fields: string[]): string {
  if (!url) return '';
  const id = extractRecordId(url);
  if (!id) return '';
  const r = map.get(id);
  if (!r) return '';
  return fields.map(f => String(r.fields[f] ?? '')).join(' ').trim();
}

interface SchadensberichteMaps {
  schadenskategorienMap: Map<string, Schadenskategorien>;
}

export function enrichSchadensberichte(
  schadensberichte: Schadensberichte[],
  maps: SchadensberichteMaps
): EnrichedSchadensberichte[] {
  return schadensberichte.map(r => ({
    ...r,
    schadenskategorieName: resolveDisplay(r.fields.schadenskategorie, maps.schadenskategorienMap, 'kategorie_name'),
  }));
}

interface SchnellmeldungMaps {
  schadenskategorienMap: Map<string, Schadenskategorien>;
}

export function enrichSchnellmeldung(
  schnellmeldung: Schnellmeldung[],
  maps: SchnellmeldungMaps
): EnrichedSchnellmeldung[] {
  return schnellmeldung.map(r => ({
    ...r,
    kategorie_schnellName: resolveDisplay(r.fields.kategorie_schnell, maps.schadenskategorienMap, 'kategorie_name'),
  }));
}
