import { useState } from 'react';

export default function Profile({ profile, saveProfile }) {
  const p = profile || {};
  const [form, setForm] = useState({ ...p });
  const [saved, setSaved] = useState(false);

  const save = async () => {
    await saveProfile(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div>
      <div className="page-header">
        <h1>Profil</h1>
        {saved && <span style={{ fontSize: 'var(--fs-small)', color: 'var(--c-success)' }}>Enregistré ✓</span>}
      </div>
      <div className="page-body">
        <div className="form-card">
          <h2>Coordonnées</h2>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Nom</label>
              <input className="form-input" value={form.name || ''} onChange={e => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input className="form-input" value={form.email || ''} onChange={e => setForm({ ...form, email: e.target.value })} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Adresse</label>
              <input className="form-input" value={form.address || ''} onChange={e => setForm({ ...form, address: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Ville</label>
              <input className="form-input" value={form.city || ''} onChange={e => setForm({ ...form, city: e.target.value })} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Téléphone</label>
              <input className="form-input" value={form.phone || ''} onChange={e => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">SIRET</label>
              <input className="form-input" value={form.siret || ''} onChange={e => setForm({ ...form, siret: e.target.value })} />
            </div>
          </div>
        </div>

        <div className="form-card">
          <h2>Banque</h2>
          <div className="form-group">
            <label className="form-label">IBAN</label>
            <input className="form-input" value={form.iban || ''} onChange={e => setForm({ ...form, iban: e.target.value })} />
          </div>
        </div>

        <div className="form-card">
          <h2>Mentions légales</h2>
          <div className="form-group">
            <label className="form-label">Numéro de déclaration d'activité</label>
            <input className="form-input" value={form.declarationNum || ''} onChange={e => setForm({ ...form, declarationNum: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Mention TVA</label>
            <input className="form-input" value={form.tvaMention || ''} onChange={e => setForm({ ...form, tvaMention: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Pénalités de retard</label>
            <textarea className="form-textarea" value={form.penalties || ''} onChange={e => setForm({ ...form, penalties: e.target.value })} rows={3} />
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button className="btn btn-primary" onClick={save}>Enregistrer</button>
        </div>
      </div>
    </div>
  );
}
