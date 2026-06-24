import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import styles from './AppShell.module.css';
import TopBar from '../TopBar/TopBar';
import BottomNav from '../BottomNav/BottomNav';

const AppShell: React.FC = () => {
  const location = useLocation();
  const isCare = location.pathname === '/care';

  return (
    <div className={styles.shell}>
      <TopBar />
      <main className={styles.main}>
        <div className={styles.content}>
          <Outlet />
        </div>
      </main>
      {!isCare && <BottomNav />}
    </div>
  );
};

export default AppShell;
