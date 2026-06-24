import React, { useState } from 'react';
import styles from './Claims.module.css';
import { myClaims } from '../../store/memberData';
import type { MemberClaim } from '../../store/memberData';
import Card from '../../components/ui/Card/Card';
import Badge from '../../components/ui/Badge/Badge';

type StatusFilter = 'All' | MemberClaim['status'];
type TypeFilter = 'All' | MemberClaim['serviceType'];

function statusVariant(status: string): 'success' | 'warning' | 'error' | 'info' | 'neutral' {
  switch (status) {
    case 'Approved': return 'success';
    case 'Pending': return 'warning';
    case 'Denied': return 'error';
    case 'In Review': return 'info';
    default: return 'neutral';
  }
}

function serviceTypeColor(type: string): string {
  switch (type) {
    case 'Medical': return '#5651bd';
    case 'Pharmacy': return '#2b7e4d';
    case 'Dental': return '#0076d7';
    case 'Vision': return '#cc9417';
    case 'Mental Health': return '#7c3aed';
    default: return '#9290a3';
  }
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

const STATUS_FILTERS: StatusFilter[] = ['All', 'Approved', 'Pending', 'In Review', 'Denied'];
const TYPE_FILTERS: TypeFilter[] = ['All', 'Medical', 'Pharmacy', 'Dental', 'Vision', 'Mental Health'];

const Claims: React.FC = () => {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('All');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = myClaims.filter(c => {
    const matchStatus = statusFilter === 'All' || c.status === statusFilter;
    const matchType = typeFilter === 'All' || c.serviceType === typeFilter;
    return matchStatus && matchType;
  });

  const totalBilled = myClaims.reduce((sum, c) => sum + c.billedAmount, 0);
  const totalPaid = myClaims.reduce((sum, c) => sum + c.planPaid, 0);
  const totalMyShare = myClaims.reduce((sum, c) => sum + c.memberResponsibility, 0);

  return (
    <div className={styles.page}>
      <h1 className={styles.pageTitle}>My Claims</h1>

      {/* Summary bar */}
      <div className={styles.summaryBar}>
        <div className={styles.summaryChip}>
          <span className={styles.summaryLabel}>Total Billed</span>
          <span className={styles.summaryValue}>${totalBilled.toLocaleString()}</span>
        </div>
        <div className={styles.summaryChip}>
          <span className={styles.summaryLabel}>Plan Paid</span>
          <span className={[styles.summaryValue, styles.summaryGreen].join(' ')}>${totalPaid.toLocaleString()}</span>
        </div>
        <div className={styles.summaryChip}>
          <span className={styles.summaryLabel}>My Share</span>
          <span className={[styles.summaryValue, styles.summaryPurple].join(' ')}>${totalMyShare.toLocaleString()}</span>
        </div>
      </div>

      {/* Filters */}
      <div className={styles.filters}>
        <div className={styles.filterRow}>
          <span className={styles.filterLabel}>Status</span>
          <div className={styles.chips}>
            {STATUS_FILTERS.map(f => (
              <button
                key={f}
                className={[styles.chip, statusFilter === f ? styles.chipActive : ''].filter(Boolean).join(' ')}
                onClick={() => setStatusFilter(f)}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
        <div className={styles.filterRow}>
          <span className={styles.filterLabel}>Type</span>
          <div className={styles.chips}>
            {TYPE_FILTERS.map(f => (
              <button
                key={f}
                className={[styles.chip, typeFilter === f ? styles.chipActive : ''].filter(Boolean).join(' ')}
                onClick={() => setTypeFilter(f)}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Claims list */}
      <div className={styles.claimsList}>
        {filtered.length === 0 && (
          <p className={styles.empty}>No claims match your filters.</p>
        )}
        {filtered.map(claim => {
          const isExpanded = expandedId === claim.id;
          return (
            <Card
              key={claim.id}
              padding="md"
              className={styles.claimCard}
              onClick={() => setExpandedId(isExpanded ? null : claim.id)}
            >
              <div className={styles.claimMain}>
                <div className={styles.claimLeft}>
                  <div
                    className={styles.typeDot}
                    style={{ backgroundColor: serviceTypeColor(claim.serviceType) }}
                  />
                  <div className={styles.claimInfo}>
                    <p className={styles.claimProvider}>{claim.provider}</p>
                    <p className={styles.claimDesc}>{claim.description}</p>
                    <div className={styles.claimMeta}>
                      <span className={styles.claimNumber}>{claim.claimNumber}</span>
                      <span className={styles.metaSep}>·</span>
                      <span className={styles.claimDate}>{formatDate(claim.serviceDate)}</span>
                    </div>
                  </div>
                </div>
                <div className={styles.claimRight}>
                  {claim.memberResponsibility > 0 && (
                    <p className={styles.claimAmount}>${claim.memberResponsibility}</p>
                  )}
                  {claim.memberResponsibility === 0 && claim.status === 'Approved' && (
                    <p className={styles.claimAmount}>$0</p>
                  )}
                  <Badge variant={statusVariant(claim.status)} size="sm">{claim.status}</Badge>
                </div>
              </div>

              {isExpanded && (
                <div className={styles.claimBreakdown}>
                  <div className={styles.breakdownRow}>
                    <span>Billed Amount</span>
                    <span>${claim.billedAmount.toLocaleString()}</span>
                  </div>
                  <div className={styles.breakdownRow}>
                    <span>Plan Paid</span>
                    <span className={styles.green}>${claim.planPaid.toLocaleString()}</span>
                  </div>
                  <div className={[styles.breakdownRow, styles.breakdownBold].join(' ')}>
                    <span>My Responsibility</span>
                    <span>${claim.memberResponsibility.toLocaleString()}</span>
                  </div>
                  <div className={styles.breakdownRow}>
                    <span>Service Type</span>
                    <Badge variant="neutral" size="sm">{claim.serviceType}</Badge>
                  </div>
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default Claims;
