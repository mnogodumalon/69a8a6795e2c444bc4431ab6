// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export interface Schadenskategorien {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    kategorie_name?: string;
    beschreibung?: string;
    prioritaet?: 'niedrig' | 'mittel' | 'hoch' | 'sehr_hoch';
  };
}

export interface Schadensberichte {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    strasse?: string;
    hausnummer?: string;
    postleitzahl?: string;
    stadt?: string;
    gps_koordinaten?: string;
    schadenskategorie?: string; // applookup -> URL zu 'Schadenskategorien' Record
    schadensbeschreibung?: string;
    schweregrad?: 'gering' | 'mittel' | 'schwer' | 'kritisch';
    foto?: string;
    melder_vorname?: string;
    melder_nachname?: string;
    melder_email?: string;
    melder_telefon?: string;
    meldedatum?: string; // Format: YYYY-MM-DD oder ISO String
  };
}

export interface Schnellmeldung {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    standort?: string;
    strasse_schnell?: string;
    stadt_schnell?: string;
    kategorie_schnell?: string; // applookup -> URL zu 'Schadenskategorien' Record
    kurzbeschreibung?: string;
    foto_schnell?: string;
    melder_name?: string;
    melder_kontakt?: string;
  };
}

export const APP_IDS = {
  SCHADENSKATEGORIEN: '69a8a65f4d1431c63eb2a9fa',
  SCHADENSBERICHTE: '69a8a66327282e88b045a88c',
  SCHNELLMELDUNG: '69a8a6644641d632e11fee6d',
} as const;

// Helper Types for creating new records
export type CreateSchadenskategorien = Schadenskategorien['fields'];
export type CreateSchadensberichte = Schadensberichte['fields'];
export type CreateSchnellmeldung = Schnellmeldung['fields'];