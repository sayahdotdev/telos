import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { calcTotal, formatCurrency } from '../data/store';

export default function InvoiceList({ invoices, clients, deleteInvoice }) {
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [filterMonth, setFilterMonth] = useState('all');

  const months = useMemo(() => {
    const set = new Set();
    (invoices || []).forEach(i => {
      const [d, m, y] = i.date.split('/');
      set.add(`${y}-${m}`);
    });
    return [...set].sort().reverse();
  }, [invoices]);

  const filtered = useMemo(() => {
    return (invoices || []).filter(inv => {
      if (filterType !== 'all' && inv.type !== filterType) return false;
      if (filterStatus !== 'all' && inv.status !== filterStatus) return false;
      if (filterMonth !== 'all') {
        const [d, m, y] = inv.date.split('/');
        if (`${y}-${m}` !== filterMonth) return false;
      }
      if (search) {
        const q = search.toLowerCase();
        const client = clients.find(c => c.id === inv.clientId);
        if (!inv.number.toLowerCase().includes(q) && !client?.name.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [invoices, search, filterStatus, filterType, filterMonth, clients]);

  return (
    <div>
      <div className="page-header">
        <h1>Factures &amp; Devis</h1>
        <div className="action-row">
          <Link to="/invoices/new" className="btn btn-primary">+ Nouveau</Link>
        </div>
      </div>
      <div className="page-body">
        <div className="table-wrapper">
          <div className="table-toolbar">
            <input className="search-input" placeholder="Rechercher par numéro ou client…" value={search} onChange={e => setSearch(e.target.value)} />
            <select className="filter-select" value={filterType} onChange={e => setFilterType(e.target.value)}>
              <option value="all">Tous les types</option> <option value="facture">Factures</option> <option value="devis">Devis</option>
            </select>
            <select className="filter-select" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
              <option value="all">Tous les statuts</option> <option value="draft">Brouillon</option> <option value="sent">Envoyée</option> <option value="paid">Payée</option>
            </select>
            <select className="filter-select" value={filterMonth} onChange={e => setFilterMonth(e.target.value)}>
              <option value="all">Tous les mois</option>
              {months.map(m => {
                const [y, mo] = m.split('-');
                return <option key={m} value={m}>{new Date(+y, +mo - 1).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}</option>;
              })}
            </select>
          </div>
          {filtered.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">◇</div>
              <h3>Aucun document</h3>
              <p>Crée ta première facture ou devis.</p>
              <Link to="/invoices/new" className="btn btn-primary">Créer</Link>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>N°</th>
                  <th>Type</th>
                  <th>Client</th>
                  <th>Date</th>
                  <th>Échéance</th>
                  <th>Montant</th>
                  <th>Statut</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(inv => {
                  const client = clients.find(c => c.id === inv.clientId);
                  return (
                    <tr key={inv.id}>
                      <td style={{ fontFamily: 'var(--font-mono)', fontSize: '12px' }}>
                        <Link to={`/invoices/${inv.id}`} style={{ color: 'var(--c-text)' }}>{inv.number}</Link>
                      </td>
                      <td style={{ fontSize: '12px', color: 'var(--c-text-muted)' }}>{inv.type === 'devis' ? 'Devis' : 'Facture'}</td>
                      <td>{client ? client.name : '—'}</td>
                      <td style={{ color: 'var(--c-text-muted)' }}>{inv.date}</td>
                      <td style={{ color: 'var(--c-text-muted)' }}>{inv.dueDate || '—'}</td>
                      <td style={{ fontFamily: 'var(--font-mono)' }}>{formatCurrency(calcTotal(inv.lines))}</td>
                      <td>
                        <span className={`badge badge-${inv.status}`}>
                          <span className={`status-dot ${inv.status}`} />
                          {inv.status === 'draft' ? 'Brouillon' : inv.status === 'sent' ? 'Envoyée' : 'Payée'}
                        </span>
                      </td>
                      <td>
                        <button className="btn btn-ghost btn-sm" onClick={() => { if (confirm('Supprimer cette facture ?')) deleteInvoice(inv.id); }}>×</button>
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
