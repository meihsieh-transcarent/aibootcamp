import React, { useState } from 'react';
import styles from './FindCare.module.css';
import { providers } from '../../store/memberData';
import type { Provider } from '../../store/memberData';
import Card from '../../components/ui/Card/Card';
import Badge from '../../components/ui/Badge/Badge';
import { SearchIcon, MapPinIcon, PhoneIcon, StarIcon } from '../../components/ui/Icons';

const SPECIALTIES = ['All', 'Family Medicine', 'Cardiology', 'Orthopedics', 'Psychiatry', 'Dentistry', 'Dermatology', 'Internal Medicine', 'Oncology'];

const FindCare: React.FC = () => {
  const [query, setQuery] = useState('');
  const [specialtyFilter, setSpecialtyFilter] = useState('All');

  const filtered = providers.filter(p => {
    const matchQuery = query === '' ||
      p.name.toLowerCase().includes(query.toLowerCase()) ||
      p.specialty.toLowerCase().includes(query.toLowerCase());
    const matchSpecialty = specialtyFilter === 'All' || p.specialty === specialtyFilter;
    return matchQuery && matchSpecialty;
  });

  return (
    <div className={styles.page}>
      <h1 className={styles.pageTitle}>Find Care</h1>

      {/* Search */}
      <div className={styles.searchWrap}>
        <SearchIcon size={18} className={styles.searchIcon} />
        <input
          className={styles.searchInput}
          type="text"
          placeholder="Search by name or specialty..."
          value={query}
          onChange={e => setQuery(e.target.value)}
        />
      </div>

      {/* Specialty filter chips */}
      <div className={styles.chips}>
        {SPECIALTIES.map(s => (
          <button
            key={s}
            className={[styles.chip, specialtyFilter === s ? styles.chipActive : ''].filter(Boolean).join(' ')}
            onClick={() => setSpecialtyFilter(s)}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Results count */}
      <p className={styles.resultsCount}>{filtered.length} provider{filtered.length !== 1 ? 's' : ''} found</p>

      {/* Provider cards */}
      <div className={styles.providerList}>
        {filtered.map(p => (
          <ProviderCard key={p.id} provider={p} />
        ))}
        {filtered.length === 0 && (
          <p className={styles.empty}>No providers match your search.</p>
        )}
      </div>
    </div>
  );
};

const ProviderCard: React.FC<{ provider: Provider }> = ({ provider: p }) => {
  return (
    <Card padding="md" className={styles.providerCard}>
      <div className={styles.providerTop}>
        <div className={styles.providerInfo}>
          <p className={styles.providerName}>{p.name}</p>
          <p className={styles.providerSpecialty}>{p.specialty}</p>
        </div>
        <div className={styles.providerBadges}>
          <Badge variant={p.networkStatus === 'In-Network' ? 'success' : 'error'} size="sm">
            {p.networkStatus}
          </Badge>
          <div className={styles.distanceBadge}>
            <MapPinIcon size={12} />
            {p.distance} mi
          </div>
        </div>
      </div>

      <div className={styles.providerMeta}>
        <div className={styles.ratingRow}>
          <StarIcon size={14} className={styles.starIcon} />
          <span className={styles.rating}>{p.rating}</span>
          <span className={[styles.acceptingDot, p.acceptingPatients ? styles.accepting : styles.notAccepting].join(' ')} />
          <span className={styles.acceptingText}>
            {p.acceptingPatients ? 'Accepting patients' : 'Not accepting patients'}
          </span>
        </div>
        <p className={styles.providerAddress}>{p.address}, {p.city}, {p.state}</p>
      </div>

      <div className={styles.providerActions}>
        <a href={`tel:${p.phone}`} className={styles.callLink}>
          <PhoneIcon size={14} />
          {p.phone}
        </a>
        {p.networkStatus === 'In-Network' && (
          <span className={styles.savingsNote}>In-network savings apply</span>
        )}
      </div>
    </Card>
  );
};

export default FindCare;
