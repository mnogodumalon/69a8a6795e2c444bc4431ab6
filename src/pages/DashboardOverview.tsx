import { useState, useMemo } from 'react';
import { useDashboardData } from '@/hooks/useDashboardData';
import { enrichSchadensberichte, enrichSchnellmeldung } from '@/lib/enrich';
import type { EnrichedSchadensberichte } from '@/types/enriched';
import type { Schadensberichte, Schnellmeldung } from '@/types/app';
import { LivingAppsService } from '@/services/livingAppsService';
import { formatDate } from '@/lib/formatters';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle, Plus, MapPin, Calendar, Zap, Edit2, Trash2, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { StatCard } from '@/components/StatCard';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { SchadensberichteDialog } from '@/components/dialogs/SchadensberichteDialog';
import { SchnellmeldungDialog } from '@/components/dialogs/SchnellmeldungDialog';
import { AI_PHOTO_SCAN } from '@/config/ai-features';

const SEVERITY_COLUMNS = [
  { key: 'kritisch', label: 'Kritisch', color: 'bg-red-500', textColor: 'text-red-700', bgLight: 'bg-red-50 border-red-200', badgeCls: 'bg-red-100 text-red-800 border-red-200' },
  { key: 'schwer',   label: 'Schwer',   color: 'bg-orange-500', textColor: 'text-orange-700', bgLight: 'bg-orange-50 border-orange-200', badgeCls: 'bg-orange-100 text-orange-800 border-orange-200' },
  { key: 'mittel',   label: 'Mittel',   color: 'bg-yellow-500', textColor: 'text-yellow-700', bgLight: 'bg-yellow-50 border-yellow-200', badgeCls: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
  { key: 'gering',   label: 'Gering',   color: 'bg-green-500', textColor: 'text-green-700', bgLight: 'bg-green-50 border-green-200', badgeCls: 'bg-green-100 text-green-800 border-green-200' },
] as const;

type SeverityKey = typeof SEVERITY_COLUMNS[number]['key'];

export default function DashboardOverview() {
  const {
    schadenskategorien, schadensberichte, schnellmeldung,
    schadenskategorienMap,
    loading, error, fetchAll,
  } = useDashboardData();

  // All hooks BEFORE early returns
  const [berichtDialogOpen, setBerichtDialogOpen] = useState(false);
  const [schnellDialogOpen, setSchnellDialogOpen] = useState(false);
  const [editBericht, setEditBericht] = useState<EnrichedSchadensberichte | null>(null);
  const [editSchnell, setEditSchnell] = useState<Schnellmeldung | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; type: 'bericht' | 'schnell' } | null>(null);
  const [activeFilter, setActiveFilter] = useState<SeverityKey | 'alle'>('alle');

  const enrichedSchadensberichte = useMemo(
    () => enrichSchadensberichte(schadensberichte, { schadenskategorienMap }),
    [schadensberichte, schadenskategorienMap]
  );
  const enrichedSchnellmeldung = useMemo(
    () => enrichSchnellmeldung(schnellmeldung, { schadenskategorienMap }),
    [schnellmeldung, schadenskategorienMap]
  );

  const byCol = useMemo(() => {
    const map: Record<string, EnrichedSchadensberichte[]> = { kritisch: [], schwer: [], mittel: [], gering: [] };
    enrichedSchadensberichte.forEach(b => {
      const key = b.fields.schweregrad ?? 'gering';
      if (map[key]) map[key].push(b);
    });
    return map;
  }, [enrichedSchadensberichte]);

  const kritischCount = byCol['kritisch']?.length ?? 0;
  const schwerCount = byCol['schwer']?.length ?? 0;

  if (loading) return <DashboardSkeleton />;
  if (error) return <DashboardError error={error} onRetry={fetchAll} />;

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    if (deleteTarget.type === 'bericht') {
      await LivingAppsService.deleteSchadensberichteEntry(deleteTarget.id);
    } else {
      await LivingAppsService.deleteSchnellmeldungEntry(deleteTarget.id);
    }
    setDeleteTarget(null);
    fetchAll();
  };

  const openCreateBericht = () => { setEditBericht(null); setBerichtDialogOpen(true); };
  const openEditBericht = (b: EnrichedSchadensberichte) => { setEditBericht(b); setBerichtDialogOpen(true); };
  const openCreateSchnell = () => { setEditSchnell(null); setSchnellDialogOpen(true); };
  const openEditSchnell = (s: Schnellmeldung) => { setEditSchnell(s); setSchnellDialogOpen(true); };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Schadensübersicht</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Straßenschäden nach Schweregrad verwalten</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={openCreateSchnell} className="gap-1.5">
            <Zap size={14} />
            Schnellmeldung
          </Button>
          <Button size="sm" onClick={openCreateBericht} className="gap-1.5">
            <Plus size={14} />
            Schadensbericht
          </Button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          title="Gesamt"
          value={String(schadensberichte.length)}
          description="Schadensberichte"
          icon={<MapPin size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Kritisch"
          value={String(kritischCount)}
          description="Sofortmaßnahmen"
          icon={<AlertCircle size={18} className="text-red-500" />}
        />
        <StatCard
          title="Schwer"
          value={String(schwerCount)}
          description="Dringend"
          icon={<AlertCircle size={18} className="text-orange-500" />}
        />
        <StatCard
          title="Schnellmeldungen"
          value={String(schnellmeldung.length)}
          description="Unbearbeitet"
          icon={<Zap size={18} className="text-yellow-500" />}
        />
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={() => setActiveFilter('alle')}
          className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${activeFilter === 'alle' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-accent'}`}
        >
          Alle ({schadensberichte.length})
        </button>
        {SEVERITY_COLUMNS.map(col => (
          <button
            key={col.key}
            onClick={() => setActiveFilter(col.key)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${activeFilter === col.key ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-accent'}`}
          >
            {col.label} ({byCol[col.key]?.length ?? 0})
          </button>
        ))}
      </div>

      {/* Kanban Board */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {SEVERITY_COLUMNS.filter(col => activeFilter === 'alle' || activeFilter === col.key).map(col => (
          <div key={col.key} className="flex flex-col gap-3">
            {/* Column Header */}
            <div className={`flex items-center gap-2 px-3 py-2 rounded-xl border ${col.bgLight}`}>
              <div className={`w-2.5 h-2.5 rounded-full ${col.color}`} />
              <span className={`text-sm font-semibold ${col.textColor}`}>{col.label}</span>
              <span className={`ml-auto text-xs font-bold px-1.5 py-0.5 rounded-full ${col.badgeCls} border`}>
                {byCol[col.key]?.length ?? 0}
              </span>
            </div>

            {/* Cards */}
            <div className="flex flex-col gap-2 min-h-[120px]">
              {byCol[col.key]?.length === 0 && (
                <button
                  onClick={openCreateBericht}
                  className="w-full border-2 border-dashed border-border rounded-xl p-4 text-sm text-muted-foreground hover:border-primary hover:text-primary transition-colors flex items-center justify-center gap-1.5"
                >
                  <Plus size={14} /> Schadensbericht anlegen
                </button>
              )}
              {byCol[col.key]?.map(bericht => (
                <SchadenskarteCard
                  key={bericht.record_id}
                  bericht={bericht}
                  col={col}
                  onEdit={() => openEditBericht(bericht)}
                  onDelete={() => setDeleteTarget({ id: bericht.record_id, type: 'bericht' })}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Schnellmeldungen */}
      {schnellmeldung.length > 0 && (
        <div className="mt-2">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-foreground flex items-center gap-2">
              <Zap size={16} className="text-yellow-500" />
              Schnellmeldungen
              <span className="text-xs font-normal text-muted-foreground">({schnellmeldung.length})</span>
            </h2>
            <Button variant="ghost" size="sm" onClick={openCreateSchnell} className="gap-1">
              <Plus size={12} /> Neu
            </Button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {enrichedSchnellmeldung.map(s => (
              <div key={s.record_id} className="bg-card border border-border rounded-xl p-4 hover:shadow-sm transition-shadow group">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {s.fields.strasse_schnell || s.fields.stadt_schnell || 'Standort unbekannt'}
                    </p>
                    {s.fields.stadt_schnell && s.fields.strasse_schnell && (
                      <p className="text-xs text-muted-foreground">{s.fields.stadt_schnell}</p>
                    )}
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => openEditSchnell(s)} className="p-1 rounded hover:bg-accent text-muted-foreground hover:text-foreground transition-colors">
                      <Edit2 size={12} />
                    </button>
                    <button onClick={() => setDeleteTarget({ id: s.record_id, type: 'schnell' })} className="p-1 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors">
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
                {s.kategorie_schnellName && (
                  <span className="inline-block text-xs bg-muted text-muted-foreground rounded-full px-2 py-0.5 mb-2">
                    {s.kategorie_schnellName}
                  </span>
                )}
                {s.fields.kurzbeschreibung && (
                  <p className="text-xs text-muted-foreground line-clamp-2">{s.fields.kurzbeschreibung}</p>
                )}
                {s.fields.melder_name && (
                  <p className="text-xs text-muted-foreground mt-2">Gemeldet von: {s.fields.melder_name}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {schnellmeldung.length === 0 && schadensberichte.length === 0 && (
        <div className="text-center py-16 border-2 border-dashed border-border rounded-2xl">
          <MapPin size={32} className="mx-auto mb-3 text-muted-foreground/40" />
          <h3 className="font-semibold text-foreground mb-1">Noch keine Schäden erfasst</h3>
          <p className="text-sm text-muted-foreground mb-4">Melden Sie den ersten Straßenschaden.</p>
          <div className="flex gap-2 justify-center">
            <Button variant="outline" onClick={openCreateSchnell}><Zap size={14} className="mr-1.5" /> Schnellmeldung</Button>
            <Button onClick={openCreateBericht}><Plus size={14} className="mr-1.5" /> Schadensbericht</Button>
          </div>
        </div>
      )}

      {/* Dialogs */}
      <SchadensberichteDialog
        open={berichtDialogOpen}
        onClose={() => { setBerichtDialogOpen(false); setEditBericht(null); }}
        onSubmit={async (fields) => {
          if (editBericht) {
            await LivingAppsService.updateSchadensberichteEntry(editBericht.record_id, fields);
          } else {
            await LivingAppsService.createSchadensberichteEntry(fields);
          }
          fetchAll();
        }}
        defaultValues={editBericht?.fields}
        schadenskategorienList={schadenskategorien}
        enablePhotoScan={AI_PHOTO_SCAN['Schadensberichte']}
      />

      <SchnellmeldungDialog
        open={schnellDialogOpen}
        onClose={() => { setSchnellDialogOpen(false); setEditSchnell(null); }}
        onSubmit={async (fields) => {
          if (editSchnell) {
            await LivingAppsService.updateSchnellmeldungEntry(editSchnell.record_id, fields);
          } else {
            await LivingAppsService.createSchnellmeldungEntry(fields);
          }
          fetchAll();
        }}
        defaultValues={editSchnell?.fields}
        schadenskategorienList={schadenskategorien}
        enablePhotoScan={AI_PHOTO_SCAN['Schnellmeldung']}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="Eintrag löschen"
        description="Möchten Sie diesen Eintrag wirklich löschen? Diese Aktion kann nicht rückgängig gemacht werden."
        onConfirm={handleDeleteConfirm}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}

function SchadenskarteCard({
  bericht,
  col,
  onEdit,
  onDelete,
}: {
  bericht: EnrichedSchadensberichte;
  col: typeof SEVERITY_COLUMNS[number];
  onEdit: () => void;
  onDelete: () => void;
}) {
  const address = [bericht.fields.strasse, bericht.fields.hausnummer].filter(Boolean).join(' ');
  const city = [bericht.fields.postleitzahl, bericht.fields.stadt].filter(Boolean).join(' ');

  return (
    <div className="bg-card border border-border rounded-xl p-4 hover:shadow-sm transition-shadow group cursor-pointer" onClick={onEdit}>
      <div className="flex items-start justify-between gap-2 mb-2.5">
        <div className="flex-1 min-w-0">
          {address && (
            <p className="text-sm font-semibold text-foreground truncate">{address}</p>
          )}
          {city && (
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
              <MapPin size={10} />
              {city}
            </p>
          )}
          {!address && !city && (
            <p className="text-sm text-muted-foreground italic">Kein Standort angegeben</p>
          )}
        </div>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity" onClick={e => e.stopPropagation()}>
          <button onClick={onEdit} className="p-1 rounded hover:bg-accent text-muted-foreground hover:text-foreground transition-colors">
            <Edit2 size={12} />
          </button>
          <button onClick={onDelete} className="p-1 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors">
            <Trash2 size={12} />
          </button>
        </div>
      </div>

      {bericht.schadenskategorieName && (
        <span className={`inline-block text-xs rounded-full px-2 py-0.5 mb-2 border font-medium ${col.badgeCls}`}>
          {bericht.schadenskategorieName}
        </span>
      )}

      {bericht.fields.schadensbeschreibung && (
        <p className="text-xs text-muted-foreground line-clamp-2 mb-2">{bericht.fields.schadensbeschreibung}</p>
      )}

      <div className="flex items-center justify-between mt-1">
        {bericht.fields.meldedatum && (
          <span className="text-xs text-muted-foreground flex items-center gap-1">
            <Calendar size={10} />
            {formatDate(bericht.fields.meldedatum)}
          </span>
        )}
        {(bericht.fields.melder_vorname || bericht.fields.melder_nachname) && (
          <span className="text-xs text-muted-foreground truncate max-w-[100px]">
            {[bericht.fields.melder_vorname, bericht.fields.melder_nachname].filter(Boolean).join(' ')}
          </span>
        )}
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-9 w-36" />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-64 rounded-2xl" />)}
      </div>
    </div>
  );
}

function DashboardError({ error, onRetry }: { error: Error; onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 gap-4">
      <div className="w-12 h-12 rounded-2xl bg-destructive/10 flex items-center justify-center">
        <AlertCircle size={22} className="text-destructive" />
      </div>
      <div className="text-center">
        <h3 className="font-semibold text-foreground mb-1">Fehler beim Laden</h3>
        <p className="text-sm text-muted-foreground max-w-xs">{error.message}</p>
      </div>
      <Button variant="outline" size="sm" onClick={onRetry}>Erneut versuchen</Button>
    </div>
  );
}
