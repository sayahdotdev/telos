import { useState } from 'react';

export default function ClientList({ clients, addClient, updateClient, deleteClient }) {
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ name: '', address: '', city: '', email: '', siret: '' });

  const reset = () => setForm({ name: '', address: '', city: '', email: '', siret: '' });

  const openNew = () => { reset(); setEditId(null); setShowForm(true); };
  const openEdit = (c) => { setForm({ name: c.name, address: c.address, city: c.city, email: c.email, siret: c.siret }); setEditId(c.id); setShowForm(true); };

  const save = async () => {
    if (!form.name.trim()) return;
    if (editId) {
      await updateClient(editId, form);
    } else {
      await addClient(form);
    }
    setShowForm(false);
    reset();
  };

  return (
    <div>
      <div className="page-header">
        <h1>Clients</h1>
        <button className="btn btn-primary" onClick={openNew}>+ Nouveau client</button>
      </div>
      <div className="page-body">
        {showForm && (
          <div className="form-card">
            <h2>{editId ? 'Modifier' : 'Nouveau'} client</h2>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Nom</label>
                <input className="form-input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="AFEC" />
              </div>
              <div className="form-group">
                <label className="form-label">SIRET</label>
                <input className="form-input" value={form.siret} onChange={e => setForm({ ...form, siret: e.target.value })} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Adresse</label>
              <input className="form-input" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} placeholder="96 rue Lamennais" />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Ville</label>
                <input className="form-input" value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} placeholder="47000, Agen" />
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input className="form-input" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 'var(--space-3)', marginTop: 'var(--space-4)' }}>
              <button className="btn btn-primary" onClick={save}>{editId ? 'Modifier' : 'Ajouter'}</button>
              <button className="btn btn-secondary" onClick={() => { setShowForm(false); reset(); }}>Annuler</button>
            </div>
          </div>
        )}

        {(!clients || clients.length === 0) && !showForm ? (
          <div className="empty-state">
            <div className="empty-icon">○</div>
            <h3>Aucun client</h3>
            <p>Ajoute ton premier client pour créer des factures.</p>
            <button className="btn btn-primary" onClick={openNew}>Ajouter un client</button>
          </div>
        ) : (
          <div className="clients-grid">
            {(clients || []).map(c => (
              <div key={c.id} className="client-card">
                <h3>{c.name}</h3>
                <p>{c.address}<br />{c.city}</p>
                {c.siret && <p style={{ fontSize: '12px', fontFamily: 'var(--font-mono)', color: 'var(--c-text-subtle)', marginTop: 4 }}>SIRET : {c.siret}</p>}
                <div className="client-actions">
                  <button className="btn btn-ghost btn-sm" onClick={() => openEdit(c)}>Modifier</button>
                  <button className="btn btn-ghost btn-sm" onClick={() => { if (confirm('Supprimer ce client ?')) deleteClient(c.id); }}>Supprimer</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
