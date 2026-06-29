import { Link } from 'react-router-dom';
import { calcTotal, formatCurrency } from '../data/store';
import DonutChart from './DonutChart';

export default function Dashboard({ invoices, clients }) {
  const factures = (invoices || []).filter(i => i.type === 'facture');
  const totalMonth = factures.filter(i => {
    const [d, m, y] = i.date.split('/');
    const now = new Date();
    return +m === now.getMonth() + 1 && +y === now.getFullYear();
  }).reduce((s, i) => s + calcTotal(i.lines), 0);

  const totalUnpaid = factures.filter(i => i.status !== 'paid')
    .reduce((s, i) => s + calcTotal(i.lines), 0);

  const totalPaid = factures.filter(i => i.status === 'paid')
    .reduce((s, i) => s + calcTotal(i.lines), 0);

  const recent = [...factures].reverse().slice(0, 5);

  return (
    <div>
      <div className="page-header">
        <h1>Dashboard</h1>
        <Link to="/invoices/new" className="btn btn-primary">+ Nouvelle facture</Link>
      </div>
      <div className="page-body">
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-value">{formatCurrency(totalMonth)}</div>
            <div className="stat-label">Chiffre du mois</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{formatCurrency(totalUnpaid)}</div>
            <div className="stat-label">Impayés</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{invoices.length}</div>
            <div className="stat-label">{factures.length} factures, {invoices.filter(i => i.type === 'devis').length} devis</div>
          </div>
        </div>

        <div className="donut-wrapper">
          <DonutChart paid={totalPaid} unpaid={totalUnpaid} />
          <div className="donut-legend">
            <div className="donut-legend-item">
              <span className="dot" style={{ background: '#111' }} />
              Payé : {formatCurrency(totalPaid)}
            </div>
            <div className="donut-legend-item">
              <span className="dot" style={{ background: '#ccc' }} />
              En attente : {formatCurrency(totalUnpaid)}
            </div>
          </div>
        </div>

        <div className="table-wrapper">
          <div className="table-toolbar">
            <span style={{ fontSize: 'var(--fs-small)', fontWeight: 600, color: 'var(--c-text-secondary)' }}>
              Dernières factures
            </span>
          </div>
          {recent.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">◇</div>
              <h3>Aucune facture</h3>
              <p>Crée ta première facture pour voir apparaître les statistiques.</p>
              <Link to="/invoices/new" className="btn btn-primary">Créer une facture</Link>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>N°</th>
                  <th>Client</th>
                  <th>Date</th>
                  <th>Montant</th>
                  <th>Statut</th>
                </tr>
              </thead>
              <tbody>
                {recent.map(inv => {
                  const client = clients.find(c => c.id === inv.clientId);
                  return (
                    <tr key={inv.id} onClick={() => window.location = `/invoices/${inv.id}`} style={{ cursor: 'pointer' }}>
                      <td style={{ fontFamily: 'var(--font-mono)', fontSize: '12px' }}>{inv.number}</td>
                      <td>{client ? client.name : '—'}</td>
                      <td style={{ color: 'var(--c-text-muted)' }}>{inv.date}</td>
                      <td style={{ fontFamily: 'var(--font-mono)' }}>{formatCurrency(calcTotal(inv.lines))}</td>
                      <td>
                        <span className={`badge badge-${inv.status}`}>
                          <span className={`status-dot ${inv.status}`} />
                          {inv.status === 'draft' ? 'Brouillon' : inv.status === 'sent' ? 'Envoyée' : 'Payée'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
