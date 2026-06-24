import React from 'react';
import { NavLink } from 'react-router-dom';
import styles from './BottomNav.module.css';
import { HomeIcon, ShieldIcon, DocumentIcon, SearchIcon, PersonIcon } from '../../ui/Icons';

const navItems = [
  { to: '/', label: 'Home', Icon: HomeIcon, end: true },
  { to: '/coverage', label: 'Coverage', Icon: ShieldIcon, end: false },
  { to: '/claims', label: 'Claims', Icon: DocumentIcon, end: false },
  { to: '/find-care', label: 'Find Care', Icon: SearchIcon, end: false },
  { to: '/account', label: 'Account', Icon: PersonIcon, end: false },
];

const BottomNav: React.FC = () => {
  return (
    <nav className={styles.bottomNav} aria-label="Main navigation">
      {navItems.map(({ to, label, Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) =>
            [styles.navItem, isActive ? styles.active : ''].filter(Boolean).join(' ')
          }
        >
          <Icon size={22} />
          <span className={styles.label}>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
};

export default BottomNav;
