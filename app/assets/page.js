'use client';

import { useState, useEffect, useCallback } from 'react';
import { fetchAssets, createAsset, updateAsset, deleteAsset } from '@/lib/api';
import { isWarrantyActive } from '@/lib/utils';
import AssetCard from '@/components/assets/AssetCard';
import AssetModal from '@/components/assets/AssetModal';
import FilterBar from '@/components/assets/FilterBar';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import Toast from '@/components/ui/Toast';
import SummaryCard from '@/components/ui/SummaryCard';
import Breadcrumb from '@/components/layout/Breadcrumb';
import CertificateModal from '@/components/ecertificate/CertificateModal';

export default function AssetsPage() {
  const [allAssets, setAllAssets] = useState([]);
  const [filteredAssets, setFilteredAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterDept, setFilterDept] = useState('');
  const [filterWarranty, setFilterWarranty] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [editAsset, setEditAsset] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [showCertificateModal, setShowCertificateModal] = useState(false);

  const [toasts, setToasts] = useState([]);

  function addToast(message, type = 'success') {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3500);
  }

  const loadFiltered = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchAssets({ search, type: filterType, department: filterDept, warrantyStatus: filterWarranty });
      setFilteredAssets(data);
    } catch {
      addToast('Failed to load assets', 'error');
    } finally {
      setLoading(false);
    }
  }, [search, filterType, filterDept, filterWarranty]);

  const loadAll = useCallback(async () => {
    try {
      const data = await fetchAssets();
      setAllAssets(data);
    } catch {
      addToast('Failed to refresh asset list', 'error');
    }
  }, []);

  useEffect(() => {
    loadFiltered();
    loadAll();
  }, [loadFiltered, loadAll]);

  const totalAssets = allAssets.length;
  const warrantyActive = allAssets.filter((a) => isWarrantyActive(a.warrantyEndDate)).length;
  const warrantyExpired = allAssets.filter((a) => !isWarrantyActive(a.warrantyEndDate)).length;

  async function handleAddOrEdit(form) {
    setSubmitting(true);
    try {
      if (editAsset) {
        await updateAsset(editAsset.assetId, form);
        addToast(`Asset ${editAsset.assetId} updated!`, 'success');
      } else {
        const created = await createAsset(form);
        addToast(`Asset ${created.assetId} added!`, 'success');
      }
      setShowModal(false);
      setEditAsset(null);
      loadFiltered();
      loadAll();
    } catch (err) {
      addToast(err.message || 'Operation failed', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setSubmitting(true);
    try {
      await deleteAsset(deleteTarget.assetId);
      addToast(`Asset ${deleteTarget.assetId} deleted`, 'info');
      setDeleteTarget(null);
      loadFiltered();
      loadAll();
    } catch (err) {
      addToast(err.message || 'Delete failed', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  const hasFilters = search || filterType || filterDept || filterWarranty;

  async function handleSyncFromCSV() {
  if (!confirm('CSV file se data MySQL mein update karna chahte ho? Ye action undo nahi ho sakta.')) return;
  setSyncing(true);
  try {
    const res = await fetch('/api/sync-csv', { method: 'POST' });
    const json = await res.json();
    if (json.success) {
      const totalUpdated = json.assets.updatedCount + json.demands.updatedCount;
      const totalErrors = json.assets.errors.length + json.demands.errors.length;
      if (totalErrors > 0) {
        addToast(`${totalUpdated} records updated, ${totalErrors} errors. Check console.`, 'error');
        console.error('Sync errors:', [...json.assets.errors, ...json.demands.errors]);
      } else {
        addToast(`✅ ${totalUpdated} records synced successfully!`, 'success');
      }
      loadFiltered();
      loadAll();
    } else {
      addToast(json.error || 'Sync failed', 'error');
    }
  } catch {
    addToast('Network error during sync', 'error');
  } finally {
    setSyncing(false);
  }
}

  function clearFilters() {
    setSearch('');
    setFilterType('');
    setFilterDept('');
    setFilterWarranty('');
  }

  return (
    <>
      <Breadcrumb crumbs={[{ label: 'Asset Inventory' }]} />
      <div className="page-wrapper">
        <div className="page-header">
          <div className="page-header-left">
            <h1>Asset Inventory</h1>
            <p>Manage all IT assets across NCR Railway departments</p>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button
           className="btn btn-secondary"
  onClick={handleSyncFromCSV}
  disabled={syncing}
>
  {syncing ? 'Syncing...' : '🔄 Sync from CSV'}
</button>
            <button
              className="btn btn-secondary"
              onClick={() => setShowCertificateModal(true)}
            >
              Generate E-Certificate
            </button>
            <button
              className="btn btn-primary btn-lg"
              onClick={() => { setEditAsset(null); setShowModal(true); }}
              id="add-asset-btn"
            >
              + Add New Asset
            </button>
          </div>
        </div>

        <div className="summary-grid">
          <SummaryCard label="Total Assets" value={totalAssets} icon="🖥" type="total" />
          <SummaryCard label="Under Warranty" value={warrantyActive} icon="✅" type="active" />
          <SummaryCard label="Warranty Expired" value={warrantyExpired} icon="⚠️" type="expired" />
        </div>

        <FilterBar
          search={search} onSearch={setSearch}
          filterType={filterType} onFilterType={setFilterType}
          filterDept={filterDept} onFilterDept={setFilterDept}
          filterWarranty={filterWarranty} onFilterWarranty={setFilterWarranty}
          onClear={clearFilters}
          hasFilters={!!hasFilters}
        />

        <div className="section-header" style={{ marginBottom: '1rem' }}>
          <div className="section-title">
            IT Assets
            <span className="badge">
              {filteredAssets.length} {hasFilters ? 'matching' : 'total'}
            </span>
          </div>
          {hasFilters && (
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              Showing filtered results
            </span>
          )}
        </div>

        <div className="assets-grid">
          {loading ? (
            <div className="loading-overlay">
              <div className="spinner" />
            </div>
          ) : filteredAssets.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">📦</div>
              <h3>{hasFilters ? 'No matching assets found' : 'No assets yet'}</h3>
              <p>
                {hasFilters
                  ? 'Try clearing your filters to see all assets.'
                  : 'Click "+ Add New Asset" to register your first IT asset.'}
              </p>
              {hasFilters && (
                <button
                  className="btn btn-secondary"
                  style={{ marginTop: '1rem' }}
                  onClick={clearFilters}
                >
                  Clear Filters
                </button>
              )}
            </div>
          ) : (
            filteredAssets.map((asset) => (
              <AssetCard
                key={asset.assetId}
                asset={asset}
                onEdit={(a) => { setEditAsset(a); setShowModal(true); }}
                onDelete={setDeleteTarget}
              />
            ))
          )}
        </div>
      </div>

      <AssetModal
        isOpen={showModal}
        onClose={() => { setShowModal(false); setEditAsset(null); }}
        onSubmit={handleAddOrEdit}
        editAsset={editAsset}
        loading={submitting}
      />

      <CertificateModal
        isOpen={showCertificateModal}
        onClose={() => setShowCertificateModal(false)}
        assets={allAssets}
        onToast={addToast}
      />

      <ConfirmDialog
        isOpen={!!deleteTarget}
        asset={deleteTarget}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={submitting}
      />

      <Toast toasts={toasts} />
    </>
  );
}
