import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/database';
import { getDefaults } from '../data/store';

export function useDexie() {
  const clients = useLiveQuery(() => db.clients.toArray(), []) || [];
  const invoices = useLiveQuery(() => db.invoices.orderBy('date').reverse().toArray(), []) || [];
  const profileRow = useLiveQuery(() => db.profile.get('main'), []);
  const templates = useLiveQuery(() => db.templates.toArray(), []) || [];
  const themeRow = useLiveQuery(() => db.settings.get('theme'), []);

  const profile = profileRow || null;
  const theme = themeRow?.value || 'light';

  const addClient = async (client) => {
    const id = crypto.randomUUID();
    await db.clients.put({ id, ...client });
    return id;
  };

  const updateClient = async (id, data) => {
    await db.clients.update(id, data);
  };

  const deleteClient = async (id) => {
    await db.clients.delete(id);
  };

  const addInvoice = async (invoice) => {
    const id = crypto.randomUUID();
    await db.invoices.put({ id, ...invoice });
    return id;
  };

  const updateInvoice = async (id, data) => {
    await db.invoices.update(id, data);
  };

  const deleteInvoice = async (id) => {
    await db.invoices.delete(id);
  };

  const updateInvoiceField = async (id, field, value) => {
    await db.invoices.update(id, { [field]: value });
  };

  const saveProfile = async (data) => {
    await db.profile.put({ id: 'main', ...data });
  };

  const initDefaults = async () => {
    const defs = await getDefaults();
    const existing = await db.profile.get('main');
    if (!existing) await db.profile.put({ id: 'main', ...defs.profile });
    const existingTemplates = await db.templates.count();
    if (existingTemplates === 0) {
      for (const t of defs.templates) {
        await db.templates.put({ ...t, id: t.id || crypto.randomUUID() });
      }
    }
    for (const [key, value] of Object.entries(defs.counters)) {
      const existing = await db.counters.get(key);
      if (!existing) await db.counters.put({ key, value });
    }
    const existingTheme = await db.settings.get('theme');
    if (!existingTheme) await db.settings.put({ key: 'theme', value: 'light' });
  };

  const setTheme = async (val) => {
    await db.settings.put({ key: 'theme', value: val });
  };

  return {
    clients, invoices, profile, templates, theme,
    addClient, updateClient, deleteClient,
    addInvoice, updateInvoice, deleteInvoice, updateInvoiceField,
    saveProfile, initDefaults, setTheme,
  };
}
