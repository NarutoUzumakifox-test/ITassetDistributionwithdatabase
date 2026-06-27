'use client';

import { useState, useEffect, useCallback } from 'react';
import { fetchAssets } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import SummaryCard from '@/components/ui/SummaryCard';
import Toast from '@/components/ui/Toast';
import Breadcrumb from '@/components/layout/Breadcrumb';

function getStatus(asset) {
  const status = String(asset.status || '').toLowerCase().trim();

  if (status.includes('maintenance')) return 'maintenance';
  if (status.includes('retired') || status.includes('disposed')) return 'retired';
  if (status.includes('available') || status.includes('unassigned') || !asset.department || asset.department === 'Unassigned') {
    return 'available';
  }
  return 'assigned';
}

function safeTime(dateValue) {
  if (!dateValue) return 0;
  const time = new Date(dateValue).getTime();
  return Number.isFinite(time) ? time : 0;
}

export default function DashboardPage() {
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState([]);

  function addToast(message, type = 'success') {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3500);
  }

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchAssets();
      setAssets(data);
    } catch {
      addToast('Failed to load asset inventory', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const statusCounts = assets.reduce(
    (acc, asset) => {
      const status = getStatus(asset);
      acc[status] += 1;
      return acc;
    },
    { available: 0, assigned: 0, maintenance: 0, retired: 0 },
  );

  const recentAssets = [...assets]
    .sort((a, b) => safeTime(b.createdAt || b.updatedAt || b.deliveryDate) - safeTime(a.createdAt || a.updatedAt || a.deliveryDate))
    .slice(0, 10);

  const recentAssignments = [...assets]
    .filter((asset) => getStatus(asset) === 'assigned')
    .sort((a, b) => safeTime(b.assignedDate || b.deliveryDate || b.updatedAt || b.createdAt) - safeTime(a.assignedDate || a.deliveryDate || a.updatedAt || a.createdAt))
    .slice(0, 10);

  return (
    <>
      <Breadcrumb crumbs={[{ label: 'Asset Inventory' }]} />
      <div className="page-wrapper">
        <div className="page-header">
          <div className="page-header-left">
            <h1>Asset Inventory</h1>
            <p>Primary inventory view with latest assets and assignments</p>
          </div>
          <a href="/assets" className="btn btn-primary">
            Manage Assets
          </a>
        </div>

        <div className="summary-grid">
          <SummaryCard label="Total Assets" value={loading ? '—' : assets.length} icon="🖥" type="total" />
          <SummaryCard label="Available Assets" value={loading ? '—' : statusCounts.available} icon="📦" type="active" />
          <SummaryCard label="Assigned Assets" value={loading ? '—' : statusCounts.assigned} icon="👤" type="info" />
          
          <SummaryCard label="Retired Assets" value={loading ? '—' : statusCounts.retired} icon="♻️" type="expired" />
        </div>

        <div className="inventory-tables-grid">
          <section className="inventory-table-card">
            <div className="section-header" style={{ marginBottom: '0.75rem' }}>
              <div className="section-title">Recent Assets</div>
            </div>
            <div className="data-table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Asset ID</th>
                    <th>Type</th>
                    <th>Department</th>
                    <th>Added</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan={5} style={{ textAlign: 'center' }}>Loading...</td></tr>
                  ) : recentAssets.length === 0 ? (
                    <tr><td colSpan={5} style={{ textAlign: 'center' }}>No assets found</td></tr>
                  ) : (
                    recentAssets.map((asset) => (
                      <tr key={asset.assetId}>
                        <td style={{ fontFamily: 'monospace', fontWeight: 700 }}>{asset.assetId}</td>
                        <td>{asset.assetType}</td>
                        <td>{asset.department || 'Unassigned'}</td>
                        <td>{formatDate(asset.createdAt || asset.updatedAt || asset.deliveryDate)}</td>
                        <td style={{ textTransform: 'capitalize' }}>{getStatus(asset)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <section className="inventory-table-card">
            <div className="section-header" style={{ marginBottom: '0.75rem' }}>
              <div className="section-title">Recent Assignments</div>
            </div>
            <div className="data-table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Asset ID</th>
                    <th>Assigned To</th>
                    <th>Department</th>
                    <th>Assigned Date</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan={4} style={{ textAlign: 'center' }}>Loading...</td></tr>
                  ) : recentAssignments.length === 0 ? (
                    <tr><td colSpan={4} style={{ textAlign: 'center' }}>No assignments found</td></tr>
                  ) : (
                    recentAssignments.map((asset) => (
                      <tr key={`assignment-${asset.assetId}`}>
                        <td style={{ fontFamily: 'monospace', fontWeight: 700 }}>{asset.assetId}</td>
                        <td>{asset.assignedTo || 'Department Allocation'}</td>
                        <td>{asset.department || 'Unassigned'}</td>
                        <td>{formatDate(asset.assignedDate || asset.deliveryDate || asset.createdAt)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
      <Toast toasts={toasts} />
    </>
  );
}
