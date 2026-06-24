import React from 'react';
import styles from './Badge.module.css';

type BadgeVariant = 'success' | 'error' | 'warning' | 'info' | 'neutral' | 'primary';

interface BadgeProps {
  variant?: BadgeVariant;
  size?: 'sm' | 'md';
  children: React.ReactNode;
  className?: string;
}

const Badge: React.FC<BadgeProps> = ({ variant = 'neutral', size = 'md', children, className }) => {
  const classes = [styles.badge, styles[variant], styles[size], className ?? ''].filter(Boolean).join(' ');
  return <span className={classes}>{children}</span>;
};

export default Badge;
