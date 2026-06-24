import React from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './Home.module.css';
import { currentMember, benefits, myClaims } from '../../store/memberData';
import Card from '../../components/ui/Card/Card';
import Badge from '../../components/ui/Badge/Badge';
import Button from '../../components/ui/Button/Button';
import ProgressBar from '../../components/ui/ProgressBar/ProgressBar';
import {
  SearchIcon,
  ShieldIcon,
  MessageIcon,
  DownloadIcon,
  ChevronRightIcon,
} from '../../components/ui/Icons';

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function claimStatusVariant(status: string): 'success' | 'warning' | 'error' | 'info' | 'neutral' {
  switch (status) {
    case 'Approved': return 'success';
    case 'Pending': return 'warning';
    case 'Denied': return 'error';
    case 'In Review': return 'info';
    default: return 'neutral';
  }
}

const Home: React.FC = () => {
  const navigate = useNavigate();
  const deductible = benefits.find(b => b.label === 'Deductible');
  const deductiblePct = deductible ? Math.round((deductible.used / deductible.total) * 100) : 0;

  const pendingClaims = myClaims.filter(c => c.status === 'Pending' || c.status === 'In Review').length;
  const recentClaims = myClaims.slice(0, 3);

  return (
    <div className={styles.page}>
      {/* Header */}
      <section className={styles.header}>
        <h1 className={styles.greeting}>{getGreeting()}, {currentMember.firstName} 👋</h1>
        <p className={styles.subtitle}>{currentMember.plan} Plan · {currentMember.employer}</p>
      </section>

      {/* Digital Insurance Card */}
      <div className={styles.memberCard}>
        <div className={styles.memberCardTop}>
          <div>
            <p className={styles.memberCardLabel}>Member</p>
            <p className={styles.memberCardName}>{currentMember.firstName} {currentMember.lastName}</p>
          </div>
          <div className={styles.memberCardBadge}>{currentMember.plan}</div>
        </div>
        <div className={styles.memberCardGrid}>
          <div>
            <p className={styles.memberCardLabel}>Member ID</p>
            <p className={styles.memberCardValue}>{currentMember.memberId}</p>
          </div>
          <div>
            <p className={styles.memberCardLabel}>Group</p>
            <p className={styles.memberCardValue}>{currentMember.groupNumber}</p>
          </div>
          <div>
            <p className={styles.memberCardLabel}>Plan Year</p>
            <p className={styles.memberCardValue}>2024</p>
          </div>
        </div>
        <div className={styles.memberCardFooter}>
          <span className={styles.memberCardTc}>TC</span>
          <span className={styles.memberCardTcWord}>Transcarent</span>
        </div>
      </div>

      {/* Quick stats */}
      <div className={styles.statsRow}>
        <Card className={styles.statCard} padding="sm">
          <p className={styles.statLabel}>Deductible</p>
          <p className={styles.statValue}>${deductible?.used.toLocaleString()} <span className={styles.statOf}>/ ${deductible?.total.toLocaleString()}</span></p>
          <ProgressBar value={deductiblePct} variant="primary" />
        </Card>
        <Card className={styles.statCard} padding="sm">
          <p className={styles.statLabel}>Claims</p>
          <p className={styles.statValue}>{myClaims.length} <span className={styles.statOf}>total</span></p>
          <p className={styles.statSub}>{pendingClaims} pending</p>
        </Card>
        <Card className={styles.statCard} padding="sm">
          <p className={styles.statLabel}>My Doctor</p>
          <p className={styles.statPcp}>{currentMember.primaryCarePhysician}</p>
        </Card>
      </div>

      {/* Recent Claims */}
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Recent Claims</h2>
          <button className={styles.viewAll} onClick={() => navigate('/claims')}>
            View all <ChevronRightIcon size={14} />
          </button>
        </div>
        <div className={styles.claimsList}>
          {recentClaims.map(claim => (
            <Card key={claim.id} padding="sm" className={styles.claimItem} onClick={() => navigate('/claims')}>
              <div className={styles.claimRow}>
                <div className={styles.claimLeft}>
                  <p className={styles.claimProvider}>{claim.provider}</p>
                  <p className={styles.claimDesc}>{claim.description}</p>
                  <div className={styles.claimMeta}>
                    <Badge variant="neutral" size="sm">{claim.serviceType}</Badge>
                    <span className={styles.claimDate}>{formatDate(claim.serviceDate)}</span>
                  </div>
                </div>
                <div className={styles.claimRight}>
                  {claim.memberResponsibility > 0 && (
                    <p className={styles.claimAmount}>${claim.memberResponsibility}</p>
                  )}
                  <Badge variant={claimStatusVariant(claim.status)} size="sm">{claim.status}</Badge>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Care Support Banner */}
      <Card className={styles.careBanner} padding="md" onClick={() => navigate('/care')}>
        <div className={styles.careBannerInner}>
          <div className={styles.careBannerText}>
            <p className={styles.careBannerTitle}>Your Care Navigator is here</p>
            <p className={styles.careBannerName}>Sarah Mitchell</p>
            <p className={styles.careBannerPreview}>"Hi James! I'm here to help you navigate your healthcare journey..."</p>
          </div>
          <Button variant="primary" size="sm" onClick={(e) => { e.stopPropagation(); navigate('/care'); }}>
            Message Sarah →
          </Button>
        </div>
      </Card>

      {/* Quick Actions */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Quick Actions</h2>
        <div className={styles.quickGrid}>
          <button className={styles.quickAction} onClick={() => navigate('/find-care')}>
            <SearchIcon size={22} />
            <span>Find a Provider</span>
          </button>
          <button className={styles.quickAction} onClick={() => navigate('/coverage')}>
            <ShieldIcon size={22} />
            <span>View Coverage</span>
          </button>
          <button className={styles.quickAction} onClick={() => navigate('/care')}>
            <MessageIcon size={22} />
            <span>Message Care Team</span>
          </button>
          <button className={styles.quickAction} onClick={() => navigate('/account')}>
            <DownloadIcon size={22} />
            <span>Download ID Card</span>
          </button>
        </div>
      </section>
    </div>
  );
};

export default Home;
