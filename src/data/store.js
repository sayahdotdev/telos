export function formatCurrency(n) {
  return `${n.toFixed(2).replace('.', ',')} €`;
}

export function todayStr() {
  const d = new Date();
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}

export function dateToStr(d) {
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}

export function parseDate(str) {
  const [d, m, y] = str.split('/');
  return new Date(+y, +m - 1, +d);
}

export function dueDateStr(fromStr, days = 30) {
  const d = parseDate(fromStr);
  d.setDate(d.getDate() + days);
  return dateToStr(d);
}

export function calcLineTotal(line) {
  return (line.qty || 0) * (line.unitPrice || 0);
}

export function calcTotal(lines) {
  return lines.reduce((s, l) => s + calcLineTotal(l), 0);
}

import { db } from '../db/database';

export async function generateNumber(type) {
  const now = new Date();
  const ym = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}`;
  const prefix = type === 'devis' ? 'DEV' : 'FAC';
  let counter = await db.counters.get(type);
  const num = (counter?.value || 1);
  await db.counters.put({ key: type, value: num + 1 });
  return `${prefix}-${ym}-${String(num).padStart(3, '0')}`;
}

export async function getDefaults() {
  return {
    profile: {
      name: 'Sayah EL YATIM',
      address: '36 rue des Charretiers',
      city: '47000, Agen',
      email: 'sayah@elyatim.fr',
      phone: '07 6442 6441',
      siret: '84073472700034',
      iban: 'FR76 2823 3000 0181 9238 8735 058',
      declarationNum: 'U3307T854773',
      tvaMention: 'TVA non applicable, art. 293 B du C.G.I.',
      penalties: 'En cas de retard de paiement, une pénalité de 15% du montant total de la facture sera appliquée à compter du 31ème jour suivant la date de réception de la facture, puis 15% additionnels par semaine supplémentaire.',
    },
    templates: [
      { id: 'tpl-1', name: 'Formation TP DW WM', lines: [{ description: 'Formation TP DW WM (groupe 3)', qty: 1, unit: 'h', unitPrice: 37 }] },
    ],
    counters: { facture: 2607, devis: 2601 },
  };
}
