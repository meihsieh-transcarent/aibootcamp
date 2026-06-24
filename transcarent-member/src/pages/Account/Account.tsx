import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './Account.module.css';
import { currentMember } from '../../store/memberData';
import Card from '../../components/ui/Card/Card';
import Button from '../../components/ui/Button/Button';
import Badge from '../../components/ui/Badge/Badge';
import { CopyIcon, CheckIcon, MessageIcon, PhoneIcon, DownloadIcon } from '../../components/ui/Icons';

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

const profileFields = [
  { label: 'Full Name', value: `${currentMember.firstName} ${currentMember.lastName}` },
  { label: 'Date of Birth', value: formatDate(currentMember.dateOfBirth) },
  { label: 'Email', value: currentMember.email },
  { label: 'Phone', value: currentMember.phone },
  { label: 'Employer', value: currentMember.employer },
  { label: 'Plan', value: currentMember.plan },
  { label: 'Enrolled Since', value: formatDate(currentMember.enrolledDate) },
];

const Account: React.FC = () => {
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }

  function copyMemberId() {
    navigator.clipboard.writeText(currentMember.memberId).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.pageTitle}>My Account</h1>

      {/* Member ID Card */}
      <div className={styles.idCard}>
        <div className={styles.idCardTop}>
          <div>
            <p className={styles.idLabel}>Member</p>
            <p className={styles.idName}>{currentMember.firstName} {currentMember.lastName}</p>
          </div>
          <Badge variant="primary">{currentMember.plan}</Badge>
        </div>
        <div className={styles.idGrid}>
          <div>
            <p className={styles.idLabel}>Member ID</p>
            <div className={styles.idValueRow}>
              <p className={styles.idValue}>{currentMember.memberId}</p>
              <button className={styles.copyBtn} onClick={copyMemberId} aria-label="Copy member ID">
                {copied ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
              </button>
            </div>
          </div>
          <div>
            <p className={styles.idLabel}>Group #</p>
            <p className={styles.idValue}>{currentMember.groupNumber}</p>
          </div>
          <div>
            <p className={styles.idLabel}>Rx BIN</p>
            <p className={styles.idValue}>{currentMember.rxBin}</p>
          </div>
          <div>
            <p className={styles.idLabel}>Rx PCN</p>
            <p className={styles.idValue}>{currentMember.rxPcn}</p>
          </div>
        </div>
        <div className={styles.idFooter}>
          <span className={styles.tcPill}>TC</span>
          <span className={styles.tcWord}>Transcarent</span>
          <span className={styles.idStatus}>● Active</span>
        </div>
      </div>

      {/* Profile */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Profile</h2>
        <Card padding="none">
          {profileFields.map((f, i) => (
            <div key={f.label} className={[styles.profileRow, i < profileFields.length - 1 ? styles.profileBorder : ''].join(' ')}>
              <span className={styles.profileLabel}>{f.label}</span>
              <span className={styles.profileValue}>{f.value}</span>
            </div>
          ))}
        </Card>
      </section>

      {/* Support */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Support</h2>
        <div className={styles.supportList}>
          <Card padding="sm" className={styles.supportItem} onClick={() => navigate('/care')}>
            <div className={styles.supportRow}>
              <div className={styles.supportLeft}>
                <MessageIcon size={18} />
                <span>Message Care Navigator</span>
              </div>
              <span className={styles.chevron}>›</span>
            </div>
          </Card>
          <Card padding="sm" className={styles.supportItem}>
            <a href="tel:+18885550100" className={styles.supportLinkRow}>
              <div className={styles.supportLeft}>
                <PhoneIcon size={18} />
                <span>Call Member Services</span>
              </div>
              <span className={styles.chevron}>›</span>
            </a>
          </Card>
          <Card padding="sm" className={styles.supportItem} onClick={() => showToast('Your Summary of Benefits is being prepared...')}>
            <div className={styles.supportRow}>
              <div className={styles.supportLeft}>
                <DownloadIcon size={18} />
                <span>Download Summary of Benefits</span>
              </div>
              <span className={styles.chevron}>›</span>
            </div>
          </Card>
          <Card padding="sm" className={styles.supportItem} onClick={() => showToast('ID card request submitted! You\'ll receive it within 5–7 business days.')}>
            <div className={styles.supportRow}>
              <div className={styles.supportLeft}>
                <span className={styles.idCardIcon}>🪪</span>
                <span>Request ID Card</span>
              </div>
              <span className={styles.chevron}>›</span>
            </div>
          </Card>
        </div>
      </section>

      {/* Sign out */}
      <div className={styles.signOutSection}>
        <Button variant="danger" fullWidth>Sign Out</Button>
      </div>

      {/* Toast */}
      {toast && (
        <div className={styles.toast}>
          <CheckIcon size={16} />
          {toast}
        </div>
      )}
    </div>
  );
};

export default Account;
