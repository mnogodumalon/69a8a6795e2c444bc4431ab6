// AUTOMATICALLY GENERATED SERVICE
import { APP_IDS } from '@/types/app';
import type { Schadenskategorien, Schadensberichte, Schnellmeldung } from '@/types/app';

// Base Configuration
const API_BASE_URL = 'https://my.living-apps.de/rest';

// --- HELPER FUNCTIONS ---
export function extractRecordId(url: string | null | undefined): string | null {
  if (!url) return null;
  // Extrahiere die letzten 24 Hex-Zeichen mit Regex
  const match = url.match(/([a-f0-9]{24})$/i);
  return match ? match[1] : null;
}

export function createRecordUrl(appId: string, recordId: string): string {
  return `https://my.living-apps.de/rest/apps/${appId}/records/${recordId}`;
}

async function callApi(method: string, endpoint: string, data?: any) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',  // Nutze Session Cookies für Auth
    body: data ? JSON.stringify(data) : undefined
  });
  if (!response.ok) throw new Error(await response.text());
  // DELETE returns often empty body or simple status
  if (method === 'DELETE') return true;
  return response.json();
}

/** Upload a file to LivingApps. Returns the file URL for use in record fields. */
export async function uploadFile(file: File | Blob, filename?: string): Promise<string> {
  const formData = new FormData();
  formData.append('file', file, filename ?? (file instanceof File ? file.name : 'upload'));
  const res = await fetch(`${API_BASE_URL}/files`, {
    method: 'POST',
    credentials: 'include',
    body: formData,
  });
  if (!res.ok) throw new Error(`File upload failed: ${res.status}`);
  const data = await res.json();
  return data.url;
}

export class LivingAppsService {
  // --- SCHADENSKATEGORIEN ---
  static async getSchadenskategorien(): Promise<Schadenskategorien[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.SCHADENSKATEGORIEN}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getSchadenskategorienEntry(id: string): Promise<Schadenskategorien | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.SCHADENSKATEGORIEN}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createSchadenskategorienEntry(fields: Schadenskategorien['fields']) {
    return callApi('POST', `/apps/${APP_IDS.SCHADENSKATEGORIEN}/records`, { fields });
  }
  static async updateSchadenskategorienEntry(id: string, fields: Partial<Schadenskategorien['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.SCHADENSKATEGORIEN}/records/${id}`, { fields });
  }
  static async deleteSchadenskategorienEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.SCHADENSKATEGORIEN}/records/${id}`);
  }

  // --- SCHADENSBERICHTE ---
  static async getSchadensberichte(): Promise<Schadensberichte[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.SCHADENSBERICHTE}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getSchadensberichteEntry(id: string): Promise<Schadensberichte | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.SCHADENSBERICHTE}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createSchadensberichteEntry(fields: Schadensberichte['fields']) {
    return callApi('POST', `/apps/${APP_IDS.SCHADENSBERICHTE}/records`, { fields });
  }
  static async updateSchadensberichteEntry(id: string, fields: Partial<Schadensberichte['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.SCHADENSBERICHTE}/records/${id}`, { fields });
  }
  static async deleteSchadensberichteEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.SCHADENSBERICHTE}/records/${id}`);
  }

  // --- SCHNELLMELDUNG ---
  static async getSchnellmeldung(): Promise<Schnellmeldung[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.SCHNELLMELDUNG}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getSchnellmeldungEntry(id: string): Promise<Schnellmeldung | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.SCHNELLMELDUNG}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createSchnellmeldungEntry(fields: Schnellmeldung['fields']) {
    return callApi('POST', `/apps/${APP_IDS.SCHNELLMELDUNG}/records`, { fields });
  }
  static async updateSchnellmeldungEntry(id: string, fields: Partial<Schnellmeldung['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.SCHNELLMELDUNG}/records/${id}`, { fields });
  }
  static async deleteSchnellmeldungEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.SCHNELLMELDUNG}/records/${id}`);
  }

}