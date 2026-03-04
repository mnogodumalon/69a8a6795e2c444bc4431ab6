import { useState, useEffect } from 'react';
import { LivingAppsService, extractRecordId, createRecordUrl } from '@/services/livingAppsService';
import type { Schnellmeldung, Schadenskategorien } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table, TableBody, TableCell, TableHead,
  TableHeader, TableRow,
} from '@/components/ui/table';
import { Pencil, Trash2, Plus, Search, FileText } from 'lucide-react';
import { SchnellmeldungDialog } from '@/components/dialogs/SchnellmeldungDialog';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { PageShell } from '@/components/PageShell';
import { AI_PHOTO_SCAN } from '@/config/ai-features';

export default function SchnellmeldungPage() {
  const [records, setRecords] = useState<Schnellmeldung[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<Schnellmeldung | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Schnellmeldung | null>(null);
  const [schadenskategorienList, setSchadenskategorienList] = useState<Schadenskategorien[]>([]);

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    setLoading(true);
    try {
      const [mainData, schadenskategorienData] = await Promise.all([
        LivingAppsService.getSchnellmeldung(),
        LivingAppsService.getSchadenskategorien(),
      ]);
      setRecords(mainData);
      setSchadenskategorienList(schadenskategorienData);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate(fields: Schnellmeldung['fields']) {
    await LivingAppsService.createSchnellmeldungEntry(fields);
    await loadData();
    setDialogOpen(false);
  }

  async function handleUpdate(fields: Schnellmeldung['fields']) {
    if (!editingRecord) return;
    await LivingAppsService.updateSchnellmeldungEntry(editingRecord.record_id, fields);
    await loadData();
    setEditingRecord(null);
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    await LivingAppsService.deleteSchnellmeldungEntry(deleteTarget.record_id);
    setRecords(prev => prev.filter(r => r.record_id !== deleteTarget.record_id));
    setDeleteTarget(null);
  }

  function getSchadenskategorienDisplayName(url?: string) {
    if (!url) return '—';
    const id = extractRecordId(url);
    return schadenskategorienList.find(r => r.record_id === id)?.fields.kategorie_name ?? '—';
  }

  const filtered = records.filter(r => {
    if (!search) return true;
    const s = search.toLowerCase();
    return Object.values(r.fields).some(v => {
      if (v == null) return false;
      if (Array.isArray(v)) return v.some(item => typeof item === 'object' && item !== null && 'label' in item ? String((item as any).label).toLowerCase().includes(s) : String(item).toLowerCase().includes(s));
      if (typeof v === 'object' && 'label' in (v as any)) return String((v as any).label).toLowerCase().includes(s);
      return String(v).toLowerCase().includes(s);
    });
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <PageShell
      title="Schnellmeldung"
      subtitle={`${records.length} Schnellmeldung im System`}
      action={
        <Button onClick={() => setDialogOpen(true)} className="shrink-0">
          <Plus className="h-4 w-4 mr-2" /> Hinzufügen
        </Button>
      }
    >
      <div className="relative w-full max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Schnellmeldung suchen..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>
      <div className="rounded-lg border bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Standort</TableHead>
              <TableHead>Straße</TableHead>
              <TableHead>Stadt</TableHead>
              <TableHead>Art des Schadens</TableHead>
              <TableHead>Kurzbeschreibung</TableHead>
              <TableHead>Foto</TableHead>
              <TableHead>Ihr Name</TableHead>
              <TableHead>Kontakt (E-Mail oder Telefon)</TableHead>
              <TableHead className="w-24">Aktionen</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map(record => (
              <TableRow key={record.record_id} className="hover:bg-muted/50 transition-colors">
                <TableCell>{record.fields.standort ?? '—'}</TableCell>
                <TableCell className="font-medium">{record.fields.strasse_schnell ?? '—'}</TableCell>
                <TableCell>{record.fields.stadt_schnell ?? '—'}</TableCell>
                <TableCell>{getSchadenskategorienDisplayName(record.fields.kategorie_schnell)}</TableCell>
                <TableCell className="max-w-xs"><span className="truncate block">{record.fields.kurzbeschreibung ?? '—'}</span></TableCell>
                <TableCell>{record.fields.foto_schnell ? <div className="relative h-8 w-8 rounded bg-muted overflow-hidden"><div className="absolute inset-0 flex items-center justify-center"><FileText size={14} className="text-muted-foreground" /></div><img src={record.fields.foto_schnell} alt="" className="relative h-full w-full object-cover" onError={e => { (e.target as HTMLImageElement).style.display = "none"; }} /></div> : '—'}</TableCell>
                <TableCell>{record.fields.melder_name ?? '—'}</TableCell>
                <TableCell>{record.fields.melder_kontakt ?? '—'}</TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" onClick={() => setEditingRecord(record)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => setDeleteTarget(record)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={9} className="text-center py-16 text-muted-foreground">
                  {search ? 'Keine Ergebnisse gefunden.' : 'Noch keine Schnellmeldung. Jetzt hinzufügen!'}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <SchnellmeldungDialog
        open={dialogOpen || !!editingRecord}
        onClose={() => { setDialogOpen(false); setEditingRecord(null); }}
        onSubmit={editingRecord ? handleUpdate : handleCreate}
        defaultValues={editingRecord?.fields}
        schadenskategorienList={schadenskategorienList}
        enablePhotoScan={AI_PHOTO_SCAN['Schnellmeldung']}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Schnellmeldung löschen"
        description="Soll dieser Eintrag wirklich gelöscht werden? Diese Aktion kann nicht rückgängig gemacht werden."
      />
    </PageShell>
  );
}