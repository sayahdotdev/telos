import { NavLink } from 'react-router-dom';
import logoSrc from '../assets/logo.svg';
import { IconDashboard, IconFileText, IconUsers, IconUserCircle, IconSettings, IconMoon, IconSun } from './Icons';

export default function Sidebar({ theme, setTheme }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <img src={logoSrc} alt="telos" style={{ width: 28, height: 28, flexShrink: 0, borderRadius: 6 }} />
        <span className="brand-name">Télosisme</span>
      </div>
      <nav className="sidebar-nav">
        <NavLink to="/" end className={({ isActive }) => isActive ? 'active' : ''}>
          <span className="nav-icon"><IconDashboard /></span>
          Dashboard
        </NavLink>
        <NavLink to="/invoices" className={({ isActive }) => isActive ? 'active' : ''}>
          <span className="nav-icon"><IconFileText /></span>
          Factures
        </NavLink>
        <NavLink to="/clients" className={({ isActive }) => isActive ? 'active' : ''}>
          <span className="nav-icon"><IconUsers /></span>
          Clients
        </NavLink>
        <NavLink to="/profile" className={({ isActive }) => isActive ? 'active' : ''}>
          <span className="nav-icon"><IconUserCircle /></span>
          Profil
        </NavLink>
        <NavLink to="/settings" className={({ isActive }) => isActive ? 'active' : ''}>
          <span className="nav-icon"><IconSettings /></span>
          Paramètres
        </NavLink>
        <button className="theme-toggle" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
          <span className="nav-icon">{theme === 'light' ? <IconMoon /> : <IconSun />}</span>
          {theme === 'light' ? 'Mode sombre' : 'Mode clair'}
        </button>
      </nav>
        <div className="sidebar-footer">télosisme v1</div>
    </aside>
  );
}
