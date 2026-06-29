import { NavLink } from 'react-router-dom';
import logoSrc from '../assets/logo.svg';

const navItems = [
  { to: '/', label: 'Dashboard', icon: '◉' },
  { to: '/invoices', label: 'Factures', icon: '◇' },
  { to: '/clients', label: 'Clients', icon: '○' },
  { to: '/profile', label: 'Profil', icon: '◎' },
  { to: '/settings', label: 'Paramètres', icon: '◈' },
];

export default function Sidebar({ theme, setTheme }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <img src={logoSrc} alt="sayah" style={{ width: 28, height: 28, flexShrink: 0, borderRadius: 6 }} />
        <span className="brand-name">Telos</span>
      </div>
      <nav className="sidebar-nav">
        {navItems.map(item => (
          <NavLink key={item.to} to={item.to} end={item.to === '/'}
            className={({ isActive }) => isActive ? 'active' : ''}>
            <span className="nav-icon">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
        <button className="theme-toggle" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
          <span className="nav-icon">{theme === 'light' ? '◐' : '◑'}</span>
          {theme === 'light' ? 'Mode sombre' : 'Mode clair'}
        </button>
      </nav>
      <div className="sidebar-footer">        telos v1</div>
    </aside>
  );
}
