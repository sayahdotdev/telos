import { useRef } from 'react';
import { db, resetAllData } from '../db/database';

export default function Settings({ templates }) {
  const fileRef = useRef(null);

  const handleExport = async () => {
      const data = {
        clients: await db.clients.toArray(),
        invoices: await db.invoices.toArray(),
        profile: await db.profile.get('main'),
        templates: await db.templates.toArray(),
        counters: await db.counters.toArray(),
        theme: await db.settings.get('theme'),
      };
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sayahdotdev-invoice-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
  };

  const handleImport = () => fileRef.current?.click();

  const onFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      try {
        const imported = JSON.parse(ev.target.result);
        await resetAllData();
        if (imported.clients?.length) await db.clients.bulkPut(imported.clients);
        if (imported.invoices?.length) await db.invoices.bulkPut(imported.invoices);
        if (imported.profile) await db.profile.put({ id: 'main', ...imported.profile });
        if (imported.templates?.length) await db.templates.bulkPut(imported.templates);
        if (imported.counters?.length) for (const c of imported.counters) await db.counters.put(c);
        if (imported.theme) await db.settings.put({ key: 'theme', value: imported.theme });
        alert('Données importées avec succès ! Rafraîchis la page.');
      } catch {
        alert('Fichier invalide.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleReset = async () => {
    if (!confirm('⚠️ Supprimer TOUTES les données ?')) return;
    if (!confirm('Confirmation : veux-tu vraiment réinitialiser toutes les données ?')) return;
    await resetAllData();
    alert('Données réinitialisées. Rafraîchis la page.');
  };

  return (
    <div>
      <div className="page-header">
        <h1>Paramètres</h1>
      </div>
      <div className="page-body">
        <div className="form-card">
          <h2>Sauvegarde</h2>
          <p style={{ fontSize: 'var(--fs-small)', color: 'var(--c-text-muted)', marginBottom: 'var(--space-5)', lineHeight: 1.5 }}>
            Les données sont stockées en local (IndexedDB). Exporte régulièrement une sauvegarde.
          </p>
          <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
            <button className="btn btn-primary" onClick={handleExport}>Exporter les données (JSON)</button>
            <button className="btn btn-secondary" onClick={handleImport}>Importer des données</button>
            <input ref={fileRef} type="file" accept=".json" onChange={onFileChange} style={{ display: 'none' }} />
          </div>
        </div>

        <div className="form-card">
          <h2>Templates de prestations</h2>
          <p style={{ fontSize: 'var(--fs-small)', color: 'var(--c-text-muted)', marginBottom: 'var(--space-5)' }}>
            Les templates apparaissent dans le formulaire de création de facture.
          </p>
          {(templates || []).map(tpl => (
            <div key={tpl.id} style={{ padding: 'var(--space-3) 0', borderBottom: '1px solid var(--c-border)', fontSize: 'var(--fs-small)' }}>
              <strong>{tpl.name}</strong> — {tpl.lines.map(l => l.description).join(', ')}
            </div>
          ))}
        </div>

        <div className="form-card" style={{ borderColor: 'var(--c-error)' }}>
          <h2 style={{ color: 'var(--c-error)' }}>Zone dangereuse</h2>
          <p style={{ fontSize: 'var(--fs-small)', color: 'var(--c-text-muted)', marginBottom: 'var(--space-5)' }}>
            Réinitialise toutes les données (factures, clients, templates). Action irréversible.
          </p>
          <button className="btn btn-danger" onClick={handleReset}>Réinitialiser toutes les données</button>
        </div>
      </div>
    </div>
  );
}
