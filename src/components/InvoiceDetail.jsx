import { useParams, useNavigate, Link } from 'react-router-dom';
import { calcTotal, formatCurrency, todayStr } from '../data/store';

export default function InvoiceDetail({ invoices, clients, profile, updateInvoiceField }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const inv = (invoices || []).find(i => i.id === id);

  if (!inv) {
    return (
      <div className="empty-state">
        <h3>Facture introuvable</h3>
        <Link to="/invoices" className="btn btn-primary">Retour aux factures</Link>
      </div>
    );
  }

  const client = (clients || []).find(c => c.id === inv.clientId);
  const total = calcTotal(inv.lines);
  const p = profile || {};

  const markSent = async () => { await updateInvoiceField(inv.id, 'status', 'sent'); };
  const markPaid = async () => { await updateInvoiceField(inv.id, 'status', 'paid'); await updateInvoiceField(inv.id, 'paymentDate', todayStr()); };
  const markUnpaid = async () => { await updateInvoiceField(inv.id, 'status', 'draft'); await updateInvoiceField(inv.id, 'paymentDate', null); };
  const addReminder = async () => {
    const reminders = [...(inv.reminders || []), { date: todayStr() }];
    await updateInvoiceField(inv.id, 'reminders', reminders);
  };

  const exportPDF = async () => {
    const { default: html2canvas } = await import('html2canvas');
    const { default: jsPDF } = await import('jspdf');
    const el = document.getElementById('invoice-pdf-content');
    if (!el) return;
    const canvas = await html2canvas(el, { scale: 2, useCORS: true });
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pdfW = pdf.internal.pageSize.getWidth();
    const pdfH = (canvas.height * pdfW) / canvas.width;
    pdf.addImage(imgData, 'PNG', 0, 0, pdfW, pdfH);
    pdf.save(`${inv.number}.pdf`);
  };

  return (
    <div>
      <div className="page-header">
        <h1 style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--fs-h3)' }}>{inv.number}</h1>
        <div className="action-row">
          <span className={`badge badge-${inv.status}`}>
            <span className={`status-dot ${inv.status}`} />
            {inv.status === 'draft' ? 'Brouillon' : inv.status === 'sent' ? 'Envoyée' : 'Payée'}
          </span>
        </div>
      </div>
      <div className="page-body">
        <div className="invoice-detail-actions">
          <button className="btn btn-secondary btn-sm" onClick={() => navigate(`/invoices/${inv.id}/edit`)}>Modifier</button>
          {inv.status === 'draft' && <button className="btn btn-secondary btn-sm" onClick={markSent}>Marquer envoyée</button>}
          {inv.status === 'sent' && <button className="btn btn-primary btn-sm" onClick={markPaid}>Marquer payée</button>}
          {inv.status === 'paid' && <button className="btn btn-ghost btn-sm" onClick={markUnpaid}>Annuler paiement</button>}
          <button className="btn btn-ghost btn-sm" onClick={addReminder}>+ Relance ({inv.reminders?.length || 0})</button>
          <button className="btn btn-primary btn-sm" onClick={exportPDF}>Exporter PDF</button>
        </div>

        {inv.paymentDate && (
          <div className="invoice-card" style={{ borderLeft: '3px solid var(--c-success)' }}>
            <div style={{ fontSize: 'var(--fs-small)', color: 'var(--c-success)', fontWeight: 600 }}>Payée le {inv.paymentDate}</div>
          </div>
        )}

        <div className="invoice-card">
          <div className="info-row"><span className="info-label">Client</span><span className="info-value">{client?.name || '—'}</span></div>
          <div className="info-row"><span className="info-label">Date d'émission</span><span className="info-value">{inv.date}</span></div>
          <div className="info-row"><span className="info-label">Échéance</span><span className="info-value">{inv.dueDate || '—'}</span></div>
          <div className="info-row"><span className="info-label">Description</span><span className="info-value">{inv.description || '—'}</span></div>
        </div>

        <div className="invoice-card">
          <table className="lines-table">
            <thead><tr>
              <th style={{ width: '50%' }}>Description</th>
              <th style={{ width: 60 }}>Qté</th>
              <th style={{ width: 60 }}>Unité</th>
              <th style={{ width: 100 }}>Prix unitaire</th>
              <th style={{ width: 100 }}>Total</th>
            </tr></thead>
            <tbody>
              {inv.lines.map(line => (
                <tr key={line.id || Math.random()}>
                  <td>{line.description}</td>
                  <td style={{ fontFamily: 'var(--font-mono)', textAlign: 'right', paddingRight: 'var(--space-4)' }}>{line.qty}</td>
                  <td style={{ textAlign: 'center' }}>{line.unit}</td>
                  <td style={{ fontFamily: 'var(--font-mono)', textAlign: 'right', paddingRight: 'var(--space-4)' }}>{line.unitPrice} €</td>
                  <td style={{ fontFamily: 'var(--font-mono)', textAlign: 'right' }}>{formatCurrency(line.qty * line.unitPrice)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="total-summary">
            <div className="total-row grand">
              <span className="total-label">Total</span>
              <span className="total-value">{formatCurrency(total)}</span>
            </div>
          </div>
        </div>

        {inv.reminders?.length > 0 && (
          <div className="invoice-card">
            <h2 style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--fs-h4)', fontWeight: 600, marginBottom: 'var(--space-3)' }}>Historique des relances</h2>
            {inv.reminders.map((r, i) => <div key={i} style={{ fontSize: 'var(--fs-small)', color: 'var(--c-text-muted)', marginBottom: 'var(--space-1)' }}>{r.date}</div>)}
          </div>
        )}

        <div style={{ position: 'absolute', left: -9999, top: 0 }}>
          <div id="invoice-pdf-content" className="invoice-preview">
            <div className="inv-header">
              <div className="inv-brand">
                <svg viewBox="3 3 26 26" width="32" height="32" fill="none" stroke="#111" stroke-width="2" style={{ borderRadius: 6, background: '#F6F6F6' }}>
                  <circle cx="16" cy="16" r="12"/><circle cx="16" cy="16" r="2" fill="#111" stroke="none"/>
                </svg>
                <div className="inv-brand-name">{p.name}</div>
              </div>
              <div className="inv-title">
                <h2>{inv.type === 'devis' ? 'DEVIS' : 'FACTURE'}</h2>
                <div className="inv-number">{inv.number}</div>
              </div>
            </div>
            <div className="inv-parties">
              <div className="inv-party">
                <h3>Émetteur</h3>
                <p>{p.name}<br />{p.address}<br />{p.city}<br />SIRET : {p.siret}</p>
              </div>
              <div className="inv-party right">
                <h3>Client</h3>
                <p>{client?.name || '—'}<br />{client?.address || ''}<br />{client?.city || ''}</p>
              </div>
            </div>
            <div className="inv-desc">{inv.description || `Prestation de formation pour le compte de ${client?.name || 'l\'AFEC'}`}</div>
            <table className="inv-items">
              <thead><tr>
                <th style={{ width: '50%' }}>Description</th>
                <th style={{ width: 60 }}>Qté</th>
                <th style={{ width: 60 }}>Unité</th>
                <th style={{ width: 100 }}>Prix unitaire</th>
                <th style={{ width: 100 }}>Total</th>
              </tr></thead>
              <tbody>
                {inv.lines.map((line, idx) => (
                  <tr key={idx}>
                    <td>{line.description}</td>
                    <td>{line.qty}</td>
                    <td>{line.unit === 'h' ? 'heure(s)' : 'jour(s)'}</td>
                    <td>{line.unitPrice.toFixed(2).replace('.', ',')} €</td>
                    <td>{(line.qty * line.unitPrice).toFixed(2).replace('.', ',')} €</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="inv-totals">
              <div className="inv-total-row">
                <span className="label">Total HT</span>
                <span className="value">{total.toFixed(2).replace('.', ',')} €</span>
              </div>
              <div className="inv-total-row">
                <span className="label" style={{ fontSize: 10 }}>{p.tvaMention}</span>
              </div>
            </div>
            <div className="inv-footer">
              <p><strong>{p.name}</strong> — {p.address}, {p.city}</p>
              <p>Email : {p.email} | Tél. : {p.phone} | SIRET : {p.siret} | IBAN : {p.iban}</p>
              <p>Numéro de déclaration d'activité : {p.declarationNum}</p>
              <p style={{ marginTop: 8 }}>{p.penalties}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
