import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import styles from './TopBar.module.css';
import Avatar from '../../ui/Avatar/Avatar';
import { BellIcon, ChevronLeftIcon } from '../../ui/Icons';

const TopBar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const isCare = location.pathname === '/care';

  return (
    <header className={styles.topBar}>
      <div className={styles.inner}>
        {isCare ? (
          <button className={styles.backBtn} onClick={() => navigate(-1)} aria-label="Go back">
            <ChevronLeftIcon size={22} />
            <span>Back</span>
          </button>
        ) : (
          <div className={styles.logo}>
            <span className={styles.logoPill}>TC</span>
            <span className={styles.wordmark}>Transcarent</span>
          </div>
        )}

        {isCare ? (
          <div className={styles.careTitle}>
            <span className={styles.careTitleMain}>Care Navigator</span>
            <span className={styles.careSubtitle}>
              <span className={styles.onlineDot} />
              Sarah Mitchell · Online
            </span>
          </div>
        ) : (
          <div className={styles.actions}>
            <button className={styles.iconBtn} aria-label="Notifications">
              <BellIcon size={22} />
            </button>
            <Avatar initials="JH" size="sm" />
          </div>
        )}
      </div>
    </header>
  );
};

export default TopBar;
