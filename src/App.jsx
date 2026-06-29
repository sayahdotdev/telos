import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useDexie } from './hooks/useDexie';
import { migrateFromLocalStorage } from './db/database';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import InvoiceList from './components/InvoiceList';
import InvoiceForm from './components/InvoiceForm';
import InvoiceDetail from './components/InvoiceDetail';
import ClientList from './components/ClientList';
import Profile from './components/Profile';
import Settings from './components/Settings';

export default function App() {
  const dexie = useDexie();

  useEffect(() => {
    migrateFromLocalStorage().then(() => dexie.initDefaults());
  }, []);

  return (
    <div className="app-layout" data-theme={dexie.theme}>
      <Sidebar theme={dexie.theme} setTheme={dexie.setTheme} />
      <main className="main-area">
        <Routes>
          <Route path="/" element={<Dashboard {...dexie} />} />
          <Route path="/invoices" element={<InvoiceList {...dexie} />} />
          <Route path="/invoices/new" element={<InvoiceForm {...dexie} />} />
          <Route path="/invoices/:id" element={<InvoiceDetail {...dexie} />} />
          <Route path="/invoices/:id/edit" element={<InvoiceForm {...dexie} />} />
          <Route path="/clients" element={<ClientList {...dexie} />} />
          <Route path="/profile" element={<Profile {...dexie} />} />
          <Route path="/settings" element={<Settings {...dexie} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}
