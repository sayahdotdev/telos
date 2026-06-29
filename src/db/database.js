import Dexie from 'dexie';

export const db = new Dexie('sayahInvoiceDB');

db.version(1).stores({
  clients: '++id, name, email',
  invoices: '++id, number, clientId, date, dueDate, status, type',
  profile: '&id',
  templates: '++id, name',
  counters: '&key',
  settings: '&key',
});

export async function migrateFromLocalStorage() {
  const raw = localStorage.getItem('sayahdotdev-invoice-data');
  if (!raw) return;
  try {
    const data = JSON.parse(raw);
    if (data.clients?.length) await db.clients.bulkPut(data.clients.map(c => ({ ...c, id: c.id || crypto.randomUUID() })));
    if (data.invoices?.length) await db.invoices.bulkPut(data.invoices.map(i => ({ ...i, id: i.id || crypto.randomUUID() })));
    if (data.profile) await db.profile.put({ id: 'main', ...data.profile });
    if (data.templates?.length) await db.templates.bulkPut(data.templates.map(t => ({ ...t, id: t.id || crypto.randomUUID() })));
    if (data.counters) {
      for (const [key, value] of Object.entries(data.counters)) {
        await db.counters.put({ key, value });
      }
    }
    if (data.theme) await db.settings.put({ key: 'theme', value: data.theme });
    localStorage.removeItem('sayahdotdev-invoice-data');
    console.log('Migration localStorage → IndexedDB réussie');
  } catch (e) {
    console.error('Migration échouée', e);
  }
}

export async function resetAllData() {
  await db.clients.clear();
  await db.invoices.clear();
  await db.templates.clear();
  await db.counters.clear();
  await db.profile.clear();
  await db.settings.clear();
}
