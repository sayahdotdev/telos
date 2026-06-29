import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { generateNumber, todayStr, dueDateStr, calcLineTotal, calcTotal, formatCurrency } from '../data/store';

const emptyLine = () => ({ id: crypto.randomUUID(), description: '', qty: 1, unit: 'h', unitPrice: 37 });

export default function InvoiceForm({ invoices, clients, templates, profile, addInvoice, updateInvoice }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;
  const existing = isEdit ? (invoices || []).find(i => i.id === id) : null;

  const [type, setType] = useState(existing?.type || 'facture');
  const [clientId, setClientId] = useState(existing?.clientId || '');
  const [date, setDate] = useState(existing?.date || todayStr());
  const [dueDate, setDueDate] = useState(existing?.dueDate || dueDateStr(todayStr()));
  const [lines, setLines] = useState(existing?.lines?.length ? existing.lines.map(l => ({ ...l, id: crypto.randomUUID() })) : [emptyLine()]);
  const [desc, setDesc] = useState(existing?.description || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => { setDueDate(dueDateStr(date)); }, [date]);

  const addLine = () => setLines([...lines, emptyLine()]);
  const removeLine = (id) => { if (lines.length > 1) setLines(lines.filter(l => l.id !== id)); };
  const updateLine = (id, field, value) => setLines(lines.map(l => l.id === id ? { ...l, [field]: value } : l));
  const insertTemplate = (tpl) => setLines(tpl.lines.map(l => ({ ...l, id: crypto.randomUUID() })));
  const total = calcTotal(lines);

  const handleSubmit = async (status) => {
    setSaving(true);
    if (!clientId) { alert('Sélectionne un client.'); setSaving(false); return; }
    if (!lines.length || !lines[0].description) { alert('Ajoute au moins une ligne de prestation.'); setSaving(false); return; }

    const number = existing?.number || await generateNumber(type);
    const doc = {
      type, number, date, dueDate, clientId,
      description: desc,
      lines: lines.map(({ id: _, ...rest }) => rest),
      status: existing?.status || status,
      paymentDate: existing?.paymentDate || null,
      reminders: existing?.reminders || [],
      createdAt: existing?.createdAt || new Date().toISOString(),
    };

    if (existing) {
      await updateInvoice(existing.id, doc);
    } else {
      await addInvoice(doc);
    }
    navigate('/invoices');
  };

  return (
    <div>
      <div className="page-header">
        <h1>{isEdit ? 'Modifier' : 'Nouveau'} document</h1>
      </div>
      <div className="page-body">
        <div className="form-card">
          <h2>Informations générales</h2>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Type</label>
              <select className="form-select" value={type} onChange={e => setType(e.target.value)}>
                <option value="facture">Facture</option>
                <option value="devis">Devis</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Client</label>
              <select className="form-select" value={clientId} onChange={e => setClientId(e.target.value)}>
                <option value="">Sélectionner un client…</option>
                {(clients || []).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              {(!clients || clients.length === 0) && (
                <div style={{ marginTop: 8, fontSize: 'var(--fs-small)', color: 'var(--c-text-muted)' }}>
                  Aucun client. <a href="/clients" style={{ textDecoration: 'underline' }}>Ajoute un client</a> d'abord.
                </div>
              )}
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Date</label>
              <input className="form-input" type="text" value={date} onChange={e => setDate(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Date d'échéance</label>
              <input className="form-input" type="text" value={dueDate} onChange={e => setDueDate(e.target.value)} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Description (optionnelle)</label>
            <input className="form-input" value={desc} onChange={e => setDesc(e.target.value)} placeholder="Prestation de formation…" />
          </div>
        </div>

        <div className="form-card">
          <div className="flex-between">
            <h2>Lignes de prestation</h2>
            {(templates || []).length > 0 && (
              <select className="filter-select" style={{ height: 36 }} defaultValue=""
                onChange={e => { const t = templates.find(t => t.id === e.target.value); if (t) insertTemplate(t); }}>
                <option value="">Insérer un template…</option>
                {templates.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            )}
          </div>
          <table className="lines-table">
            <thead>
              <tr>
                <th style={{ width: '50%' }}>Description</th>
                <th style={{ width: 60 }}>Qté</th>
                <th style={{ width: 60 }}>Unité</th>
                <th style={{ width: 100 }}>Prix unitaire</th>
                <th style={{ width: 100 }}>Total</th>
                <th style={{ width: 30 }}></th>
              </tr>
            </thead>
            <tbody>
              {lines.map(line => (
                <tr key={line.id}>
                  <td><input className="line-input" value={line.description} onChange={e => updateLine(line.id, 'description', e.target.value)} placeholder="Formation TP DW WM…" /></td>
                  <td><input className="line-input num" type="number" min="0" step="0.5" value={line.qty} onChange={e => updateLine(line.id, 'qty', +e.target.value || 0)} /></td>
                  <td>
                    <select className="line-input" value={line.unit} onChange={e => updateLine(line.id, 'unit', e.target.value)} style={{ appearance: 'none', cursor: 'pointer', textAlign: 'center' }}>
                      <option value="h">h</option>
                      <option value="j">j</option>
                    </select>
                  </td>
                  <td><input className="line-input num" type="number" min="0" step="1" value={line.unitPrice} onChange={e => updateLine(line.id, 'unitPrice', +e.target.value || 0)} /></td>
                  <td><span className="line-total">{formatCurrency(calcLineTotal(line))}</span></td>
                  <td><button className="line-remove" onClick={() => removeLine(line.id)}>×</button></td>
                </tr>
              ))}
            </tbody>
          </table>
          <button className="btn btn-ghost" onClick={addLine}>+ Ajouter une ligne</button>

          <div className="total-summary">
            <div className="total-row grand">
              <span className="total-label">Total {type === 'devis' ? 'estimé' : 'HT'}</span>
              <span className="total-value">{formatCurrency(total)}</span>
            </div>
            <div style={{ fontSize: 'var(--fs-small)', color: 'var(--c-text-muted)' }}>
              {profile?.tvaMention}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'flex-end' }}>
          <button className="btn btn-secondary" onClick={() => navigate('/invoices')}>Annuler</button>
          {!isEdit && (
            <button className="btn btn-secondary" disabled={saving} onClick={() => handleSubmit('draft')}>
              Sauvegarder brouillon
            </button>
          )}
          <button className="btn btn-primary" disabled={saving} onClick={() => handleSubmit(existing?.status || (isEdit ? existing.status : 'draft'))}>
            {isEdit ? 'Enregistrer' : 'Créer le document'}
          </button>
        </div>
      </div>
    </div>
  );
}
