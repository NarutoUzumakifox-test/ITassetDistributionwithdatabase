'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { fetchAssets, fetchDemands, saveDemands } from '@/lib/api';
import DistributionTable from '@/components/distribution/DistributionTable';
import Toast from '@/components/ui/Toast';
import Breadcrumb from '@/components/layout/Breadcrumb';
import { ASSET_TYPES, DEPARTMENTS } from '@/lib/constants';

const normalizeQuantity = (value) => {
  const parsedValue = Number.parseInt(`${value ?? 0}`, 10);
  if (!Number.isFinite(parsedValue) || parsedValue < 0) return 0;
  return parsedValue;
};

export default function DistributionPage() {
  const [assets, setAssets] = useState([]);
  const [demandData, setDemandData] = useState({});
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState([]);
  const saveDemandRef = useRef(null);

  function addToast(message, type = 'success') {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3500);
  }

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [a, d] = await Promise.all([fetchAssets(), fetchDemands()]);
      setAssets(a);
      setDemandData(d);
    } catch {
      addToast('Failed to load distribution data', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  /**
   * @param {string} dept
   * @param {'demandReceived'|'assetPurchased'} category
   * @param {string} type  
   * @param {number} value
   */
  function handleDemandChange(dept, category, type, value) {
    setDemandData((prev) => {
      const next = JSON.parse(JSON.stringify(prev));
      if (!next[dept]) next[dept] = { demandReceived: {}, assetPurchased: {} };
      if (!next[dept][category]) next[dept][category] = {};
      next[dept][category][type] = normalizeQuantity(value);

      clearTimeout(saveDemandRef.current);
      saveDemandRef.current = setTimeout(() => {
        saveDemands(next).catch(() => addToast('Auto-save failed', 'error'));
      }, 600);

      return next;
    });
  }

  // Summary calculations
  const totalDemanded = DEPARTMENTS.reduce((sum, dept) => {
    return sum + ASSET_TYPES.reduce((s, t) => {
      return s + normalizeQuantity(demandData[dept]?.demandReceived?.[t]);
    }, 0);
  }, 0);

  const totalPurchased = DEPARTMENTS.reduce((sum, dept) => {
    return sum + ASSET_TYPES.reduce((s, t) => {
      return s + normalizeQuantity(demandData[dept]?.assetPurchased?.[t]);
    }, 0);
  }, 0);

  const totalAssigned = assets.length;
  const gap = Math.max(0, totalPurchased - totalAssigned);

  return (
    <>
      <Breadcrumb crumbs={[{ label: 'Dashboard', href: '/' }, { label: 'Distribution' }]} />
      <div className="page-wrapper">
        <div className="page-header">
          <div className="page-header-left">
            <h1>Asset Distribution</h1>
          </div>
        </div>

        {/* Summary bar */}
        <div className="summary-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', marginBottom: '1.5rem' }}>
          <div className="summary-card total">
            <div className="summary-info">
              <div className="summary-label">Total Assets</div>
              <div className="summary-value">{assets.length}</div>
            </div>
          </div>
          <div className="summary-card warning">
            <div className="summary-info">
              <div className="summary-label">Demand Received</div>
              <div className="summary-value">{totalDemanded}</div>
            </div>
          </div>
          <div className="summary-card active">
            <div className="summary-info">
              <div className="summary-label">Asset Purchased</div>
              <div className="summary-value">{totalPurchased}</div>
            </div>
          </div>
         
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
            <div className="spinner" />
          </div>
        ) : (
          <DistributionTable
            assets={assets}
            demandData={demandData}
            onDemandChange={handleDemandChange}
          />
        )}
      </div>
      <Toast toasts={toasts} />
    </>
  );
}
