import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonCard,
  IonCardContent,
  IonSpinner,
  IonText,
  IonButton,
  IonRefresher,
  IonRefresherContent,
  IonList,
  IonBadge,
  IonSearchbar,
  IonChip,
  IonLabel,
  IonIcon,
  IonSegment,
  IonSegmentButton,
  IonActionSheet,
} from '@ionic/react';
import { checkmarkCircle, timeOutline, cashOutline, waterOutline, pricetagOutline, funnelOutline, checkmarkOutline, callOutline, downloadOutline, shareOutline } from 'ionicons/icons';
import { fetchSheetData, updateEntryStatus } from '../utils/api';
import { generateInvoicePDF } from '../utils/invoice';

const AVATAR_COLORS = ['#4CAF50', '#2196F3', '#FF9800', '#9C27B0', '#E91E63', '#00BCD4'];

function getAvatarColor(name) {
  if (!name) return AVATAR_COLORS[0];
  const code = name.charAt(0).toUpperCase().charCodeAt(0);
  return AVATAR_COLORS[code % AVATAR_COLORS.length];
}

const SORT_OPTIONS = [
  { key: 'newest', label: 'Newest' },
  { key: 'oldest', label: 'Oldest' },
  { key: 'amount_high', label: '₹ High' },
  { key: 'amount_low', label: '₹ Low' },
  { key: 'name_az', label: 'A → Z' },
];

async function shareInvoice(entry) {
  const label = entry.status === 'completed' ? 'Invoice' : 'Estimate';
  const lines = [
    `TankCare360 — ${label}`,
    `Customer: ${entry.name || '--'} | Mobile: ${entry.mobile || '--'}`,
    `Tank: ${entry.tank_capacity || '--'}L | Amount: ₹${entry.amount || 0} | Discount: -₹${entry.discount || 0}`,
    `Total: ₹${entry.final_amount || 0}`,
    `Date: ${entry.timestamp || ''}`,
    `\nClean Tanks. Safe Water. — TankCare360`,
  ].join('\n');

  if (navigator.share) {
    try {
      await navigator.share({ title: `TankCare360 ${label} - ${entry.name}`, text: lines });
    } catch { /* user cancelled */ }
  } else {
    await navigator.clipboard.writeText(lines);
    alert('Invoice details copied to clipboard!');
  }
}

async function downloadInvoice(entry) {
  await generateInvoicePDF(entry);
}

function sortEntries(entries, sortKey) {
  const sorted = [...entries];
  switch (sortKey) {
    case 'newest':
      return sorted.reverse();
    case 'oldest':
      return sorted;
    case 'amount_high':
      return sorted.sort((a, b) => Number(b.final_amount || 0) - Number(a.final_amount || 0));
    case 'amount_low':
      return sorted.sort((a, b) => Number(a.final_amount || 0) - Number(b.final_amount || 0));
    case 'name_az':
      return sorted.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    default:
      return sorted;
  }
}

export default function Dashboard() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchText, setSearchText] = useState('');
  const [activeSort, setActiveSort] = useState('newest');
  const [activeTab, setActiveTab] = useState('upcoming');
  const [updatingId, setUpdatingId] = useState(null);
  const [showSortSheet, setShowSortSheet] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchSheetData();
      setEntries(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleRefresh(event) {
    await loadData();
    event.detail.complete();
  }

  async function handleMarkComplete(entry) {
    const id = entry._rowNum;
    setUpdatingId(id);
    try {
      await updateEntryStatus(entry._rowNum, 'completed');
      setEntries((prev) =>
        prev.map((e) =>
          e._rowNum === entry._rowNum ? { ...e, status: 'completed' } : e,
        ),
      );
    } catch {
      await loadData();
    } finally {
      setUpdatingId(null);
    }
  }

  // Split by status
  const upcomingEntries = useMemo(
    () => entries.filter((e) => !e.status || e.status === 'upcoming'),
    [entries],
  );
  const completedEntries = useMemo(
    () => entries.filter((e) => e.status === 'completed'),
    [entries],
  );

  const tabEntries = activeTab === 'upcoming' ? upcomingEntries : completedEntries;

  // Filter by search
  const filteredEntries = useMemo(() => {
    const query = searchText.trim().toLowerCase();
    if (!query) return tabEntries;
    return tabEntries.filter(
      (e) =>
        (e.name || '').toLowerCase().includes(query) ||
        String(e.mobile || '').includes(query),
    );
  }, [tabEntries, searchText]);

  // Sort
  const displayEntries = useMemo(
    () => sortEntries(filteredEntries, activeSort),
    [filteredEntries, activeSort],
  );

  // Summary for current tab
  const summary = useMemo(() => ({
    total: displayEntries.reduce((s, e) => s + Number(e.final_amount || 0), 0),
    totalDiscount: displayEntries.reduce((s, e) => s + Number(e.discount || 0), 0),
    totalLitres: displayEntries.reduce((s, e) => s + Number(e.tank_capacity || 0), 0),
  }), [displayEntries]);

  function renderContent() {
    if (loading) {
      return (
        <div className="ion-text-center ion-padding" style={{ paddingTop: 40 }}>
          <IonSpinner name="crescent" color="primary" />
          <p style={{ color: '#888', fontSize: 14 }}>Loading entries...</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="ion-text-center ion-padding" style={{ paddingTop: 40 }}>
          <IonText color="danger">
            <p>{error}</p>
          </IonText>
          <IonButton fill="outline" onClick={loadData} style={{ '--border-radius': '10px' }}>
            Retry
          </IonButton>
        </div>
      );
    }

    if (entries.length === 0) {
      return (
        <div className="ion-text-center ion-padding" style={{ paddingTop: 40 }}>
          <div style={{ fontSize: 48, marginBottom: 8 }}>📋</div>
          <IonText color="medium">
            <p>No entries found. Add your first delivery!</p>
          </IonText>
        </div>
      );
    }

    if (displayEntries.length === 0) {
      return (
        <div className="ion-text-center ion-padding" style={{ paddingTop: 40 }}>
          <div style={{ fontSize: 40, marginBottom: 8 }}>🔍</div>
          <IonText color="medium">
            <p>
              {searchText
                ? `No results for "${searchText}"`
                : `No ${activeTab} deliveries`}
            </p>
          </IonText>
        </div>
      );
    }

    return (
      <IonList style={{ background: 'transparent' }}>
        {displayEntries.map((entry, index) => {
          const isUpdating = updatingId === entry._rowNum;
          const isCompleted = activeTab === 'completed';

          return (
            <IonCard key={index} className={`delivery-card ${isCompleted ? 'completed' : 'upcoming'}`}>
              <IonCardContent>
                {/* Header: Name + Badge */}
                <div className="card-header">
                  <div
                    className="customer-avatar"
                    style={{ backgroundColor: getAvatarColor(entry.name) }}
                  >
                    {(entry.name || '?').charAt(0).toUpperCase()}
                  </div>
                  <div className="customer-info">
                    <div className="customer-name">
                      {entry.name || '--'}
                    </div>
                    <div className="customer-mobile">
                      {entry.mobile || '--'}
                    </div>
                  </div>
                  <IonBadge
                    color={isCompleted ? 'medium' : 'success'}
                    style={{ fontSize: 15, padding: '6px 12px', borderRadius: 8, fontWeight: 700 }}
                  >
                    ₹{entry.final_amount || '0'}
                  </IonBadge>
                </div>

                {/* Stats Row */}
                <div className="stats-row">
                  <div className="stat">
                    <div className="stat-label">Tank</div>
                    <div className="stat-value">{entry.tank_capacity || '--'} L</div>
                  </div>
                  <div className="stat">
                    <div className="stat-label">Amount</div>
                    <div className="stat-value">₹{entry.amount || '0'}</div>
                  </div>
                  <div className="stat">
                    <div className="stat-label">Discount</div>
                    <div className="stat-value" style={{ color: '#eb445a' }}>-₹{entry.discount || '0'}</div>
                  </div>
                </div>

                {/* Timestamp */}
                {entry.timestamp ? (
                  <div style={{ fontSize: 11, color: '#aaa', marginBottom: 6 }}>
                    {entry.timestamp}
                  </div>
                ) : null}

                {/* Action Row */}
                <div className="card-actions">
                  {/* Call button */}
                  <IonButton
                    className="call-btn"
                    size="small"
                    fill="outline"
                    href={`tel:${entry.mobile}`}
                    style={{ '--border-radius': '8px' }}
                  >
                    <IonIcon icon={callOutline} slot="start" style={{ fontSize: 14 }} />
                    Call
                  </IonButton>

                  <div className="card-actions-right">
                    {/* Share */}
                    <IonButton
                      className="invoice-btn"
                      size="small"
                      fill="outline"
                      onClick={() => shareInvoice(entry)}
                      style={{ '--border-radius': '8px' }}
                    >
                      <IonIcon icon={shareOutline} slot="icon-only" style={{ fontSize: 15 }} />
                    </IonButton>

                    {/* Download */}
                    <IonButton
                      className="invoice-btn"
                      size="small"
                      fill="outline"
                      onClick={() => downloadInvoice(entry)}
                      style={{ '--border-radius': '8px' }}
                    >
                      <IonIcon icon={downloadOutline} slot="icon-only" style={{ fontSize: 15 }} />
                    </IonButton>

                    {/* Complete / Done */}
                    {!isCompleted && (
                      <IonButton
                        size="small"
                        color="success"
                        fill="solid"
                        disabled={isUpdating}
                        onClick={() => handleMarkComplete(entry)}
                        style={{ '--border-radius': '8px', fontSize: 12, height: 32, fontWeight: 600 }}
                      >
                        {isUpdating ? (
                          <IonSpinner name="dots" style={{ width: 16, height: 16 }} />
                        ) : (
                          <>
                            <IonIcon icon={checkmarkCircle} slot="start" />
                            Complete
                          </>
                        )}
                      </IonButton>
                    )}

                    {isCompleted && (
                      <IonBadge
                        color="light"
                        style={{ fontSize: 11, padding: '4px 10px', borderRadius: 6, color: '#4CAF50', border: '1px solid #4CAF50' }}
                      >
                        ✓ Done
                      </IonBadge>
                    )}
                  </div>
                </div>
              </IonCardContent>
            </IonCard>
          );
        })}
      </IonList>
    );
  }

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonTitle>Dashboard</IonTitle>
        </IonToolbar>

        {/* Tabs */}
        <IonToolbar style={{ '--background': '#fff' }}>
          <IonSegment
            value={activeTab}
            onIonChange={(e) => setActiveTab(e.detail.value)}
          >
            <IonSegmentButton value="upcoming">
              <IonLabel style={{color: '#000'}}>
                <IonIcon icon={timeOutline} style={{ marginRight: 4, verticalAlign: 'middle', fontSize: 14 }} />
                Upcoming ({upcomingEntries.length})
              </IonLabel>
            </IonSegmentButton>
            <IonSegmentButton value="completed">
              <IonLabel style={{color: '#000'}}>
                <IonIcon icon={checkmarkCircle} style={{ marginRight: 4, verticalAlign: 'middle', fontSize: 14 }} />
                Completed ({completedEntries.length})
              </IonLabel>
            </IonSegmentButton>
          </IonSegment>
        </IonToolbar>

        {/* Search */}
        <IonToolbar style={{ '--background': '#fff' }}>
          <IonSearchbar
            value={searchText}
            onIonInput={(e) => setSearchText(e.detail.value || '')}
            placeholder="Search by name or mobile..."
            debounce={300}
            animated
          />
        </IonToolbar>
      </IonHeader>

      <IonContent style={{ '--background': '#f4f6fa' }}>
        <IonRefresher onIonRefresh={handleRefresh}>
          <IonRefresherContent />
        </IonRefresher>

        {/* Summary Cards */}
        {!loading && !error && entries.length > 0 && (
          <div style={{ display: 'flex', gap: 8, padding: '14px 16px 6px' }}>
            <div className="summary-card revenue">
              <IonIcon icon={cashOutline} className="summary-icon" style={{ color: '#388E3C' }} />
              <div className="summary-label">Revenue</div>
              <div className="summary-value" style={{ color: '#388E3C' }}>₹{summary.total}</div>
            </div>
            <div className="summary-card litres">
              <IonIcon icon={waterOutline} className="summary-icon" style={{ color: '#1a7ab5' }} />
              <div className="summary-label">Litres</div>
              <div className="summary-value" style={{ color: '#1a7ab5' }}>{summary.totalLitres} L</div>
            </div>
            <div className="summary-card discount">
              <IonIcon icon={pricetagOutline} className="summary-icon" style={{ color: '#1B3A6B' }} />
              <div className="summary-label">Discount</div>
              <div className="summary-value" style={{ color: '#1B3A6B' }}>₹{summary.totalDiscount}</div>
            </div>
          </div>
        )}

        {/* Sort Button + Count Row */}
        {!loading && !error && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 16px 4px' }}>
            <span style={{ fontSize: 12, color: '#aaa', fontWeight: 500 }}>
              {displayEntries.length} entries
            </span>
            {entries.length > 0 && (
              <IonChip
                color="primary"
                outline
                onClick={() => setShowSortSheet(true)}
                style={{ fontSize: 12, height: 28, margin: 0 }}
              >
                <IonIcon icon={funnelOutline} style={{ fontSize: 13, marginRight: 4 }} />
                <IonLabel>{SORT_OPTIONS.find(o => o.key === activeSort)?.label || 'Sort'}</IonLabel>
              </IonChip>
            )}
          </div>
        )}

        <IonActionSheet
          isOpen={showSortSheet}
          onDidDismiss={() => setShowSortSheet(false)}
          header="Sort Entries"
          buttons={[
            ...SORT_OPTIONS.map((opt) => ({
              text: opt.label,
              icon: activeSort === opt.key ? checkmarkOutline : undefined,
              cssClass: activeSort === opt.key ? 'action-sheet-selected' : '',
              handler: () => setActiveSort(opt.key),
            })),
            { text: 'Cancel', role: 'cancel' },
          ]}
        />

        {renderContent()}
      </IonContent>
    </IonPage>
  );
}
