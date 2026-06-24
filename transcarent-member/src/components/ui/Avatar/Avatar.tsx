import React from 'react';
import styles from './Avatar.module.css';

interface AvatarProps {
  initials: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const Avatar: React.FC<AvatarProps> = ({ initials, size = 'md', className }) => {
  const classes = [styles.avatar, styles[size], className ?? ''].filter(Boolean).join(' ');
  return <div className={classes}>{initials}</div>;
};

export default Avatar;
