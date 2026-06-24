import React, { useEffect, useState } from 'react';
import styles from './ProgressBar.module.css';

interface ProgressBarProps {
  value: number;
  variant?: 'primary' | 'success' | 'warning' | 'error';
}

const ProgressBar: React.FC<ProgressBarProps> = ({ value, variant = 'primary' }) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const t = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(t);
  }, []);

  const clampedValue = Math.min(100, Math.max(0, value));

  return (
    <div className={styles.track} role="progressbar" aria-valuenow={clampedValue} aria-valuemin={0} aria-valuemax={100}>
      <div
        className={[styles.fill, styles[variant]].join(' ')}
        style={{ width: mounted ? `${clampedValue}%` : '0%' }}
      />
    </div>
  );
};

export default ProgressBar;
