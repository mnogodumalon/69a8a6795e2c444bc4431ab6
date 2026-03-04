import type { Schadensberichte, Schnellmeldung } from './app';

export type EnrichedSchadensberichte = Schadensberichte & {
  schadenskategorieName: string;
};

export type EnrichedSchnellmeldung = Schnellmeldung & {
  kategorie_schnellName: string;
};
