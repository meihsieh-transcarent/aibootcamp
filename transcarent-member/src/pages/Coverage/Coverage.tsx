import React, { useState } from 'react';
import styles from './Coverage.module.css';
import { benefits } from '../../store/memberData';
import type { Benefit } from '../../store/memberData';
import Card from '../../components/ui/Card/Card';
import ProgressBar from '../../components/ui/ProgressBar/ProgressBar';

type Category = 'Medical' | 'Pharmacy' | 'Dental' | 'Vision' | 'Mental Health';

const TABS: Category[] = ['Medical', 'Pharmacy', 'Dental', 'Vision', 'Mental Health'];

function formatValue(b: Benefit): string {
  if (b.unit === '$') return `$${b.used.toLocaleString()} used of $${b.total.toLocaleString()}`;
  return `${b.used} used of ${b.total} ${b.unit}`;
}

function formatReset(date: string): string {
  return `Resets ${new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
}

function getProgressVariant(pct: number): 'primary' | 'warning' | 'error' {
  if (pct >= 90) return 'error';
  if (pct >= 70) return 'warning';
  return 'primary';
}

const planHighlights = [
  { label: 'In-network PCP copay', value: '$20' },
  { label: 'Specialist copay', value: '$40' },
  { label: 'Emergency room', value: '$250' },
  { label: 'Urgent care', value: '$75' },
  { label: 'Generic Rx', value: '$10' },
];

const Coverage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Category>('Medical');

  const filtered = benefits.filter(b => b.category === activeTab);

  return (
    <div className={styles.page}>
      <h1 className={styles.pageTitle}>My Coverage</h1>

      {/* Tabs */}
      <div className={styles.tabRow}>
        {TABS.map(tab => (
          <button
            key={tab}
            className={[styles.tab, activeTab === tab ? styles.tabActive : ''].filter(Boolean).join(' ')}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Benefits */}
      <div className={styles.benefitsList}>
        {filtered.length === 0 && (
          <p className={styles.empty}>No benefits found for this category.</p>
        )}
        {filtered.map(b => {
          const pct = Math.round((b.used / b.total) * 100);
          return (
            <Card key={b.label} padding="md" className={styles.benefitCard}>
              <div className={styles.benefitHeader}>
                <span className={styles.benefitLabel}>{b.label}</span>
                <span className={styles.benefitPct}>{pct}%</span>
              </div>
              <ProgressBar value={pct} variant={getProgressVariant(pct)} />
              <div className={styles.benefitFooter}>
                <span className={styles.benefitUsed}>{formatValue(b)}</span>
                <span className={styles.benefitReset}>{formatReset(b.resetDate)}</span>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Plan Highlights */}
      <section className={styles.highlights}>
        <h2 className={styles.highlightsTitle}>Plan Highlights</h2>
        <Card padding="none">
          {planHighlights.map((h, i) => (
            <div key={h.label} className={[styles.highlightRow, i < planHighlights.length - 1 ? styles.highlightBorder : ''].join(' ')}>
              <span className={styles.highlightLabel}>{h.label}</span>
              <span className={styles.highlightValue}>{h.value}</span>
            </div>
          ))}
        </Card>
      </section>
    </div>
  );
};

export default Coverage;
