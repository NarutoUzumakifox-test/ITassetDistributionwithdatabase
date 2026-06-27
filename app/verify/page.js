'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { fetchAssets } from '@/lib/api';
import { formatDate } from '@/lib/utils';

export default function VerifyPage() {
  const searchParams = useSearchParams();
  const assetId = searchParams.get('assetId');
  const [asset, setAsset] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!assetId) {
      setError('No asset ID provided.');
      setLoading(false);
      return;
    }

    const fetchAsset = async () => {
      try {
        const allAssets = await fetchAssets();
        const found = allAssets.find((a) => a.assetId === assetId);
        if (found) {
          setAsset(found);
        } else {
          setError(`Asset ${assetId} not found in inventory.`);
        }
      } catch {
        setError('Failed to fetch asset details.');
      } finally {
        setLoading(false);
      }
    };

    fetchAsset();
  }, [assetId]);

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-primary)' }}>
        <div className="spinner" />
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-primary)', padding: '2rem' }}>
        <div style={{ maxWidth: 600, textAlign: 'center' }}>
          <div style={{ fontSize: 48, marginBottom: '1rem' }}>❌</div>
          <h1 style={{ marginBottom: '1rem', color: 'var(--text-primary)' }}>Verification Failed</h1>
          <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>{error}</p>
          <a href="/" className="btn btn-primary">Return to Portal</a>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', padding: '2rem' }}>
      <div style={{ maxWidth: 700, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ fontSize: 48, marginBottom: '1rem' }}>✅</div>
          <h1 style={{ marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Asset Verified</h1>
          <p style={{ color: 'var(--text-muted)' }}>Certificate is authentic. Here are the asset details:</p>
        </div>

        <div className="inventory-table-card" style={{ padding: '2rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            <div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '0.5rem' }}>Asset ID</div>
              <div style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)' }}>{asset.assetId}</div>
            </div>

            <div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '0.5rem' }}>Asset Type</div>
              <div style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)' }}>{asset.assetType}</div>
            </div>

            <div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '0.5rem' }}>Serial Number</div>
              <div style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)' }}>{asset.serialNumber || '—'}</div>
            </div>

            <div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '0.5rem' }}>Department</div>
              <div style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)' }}>{asset.department || 'Unassigned'}</div>
            </div>

            <div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '0.5rem' }}>Assigned To</div>
              <div style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)' }}>{asset.assignedTo || '—'}</div>
            </div>

            <div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '0.5rem' }}>Status</div>
              <div style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)', textTransform: 'capitalize' }}>
                {asset.status || 'Unknown'}
              </div>
            </div>

            <div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '0.5rem' }}>Warranty End Date</div>
              <div style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)' }}>
                {asset.warrantyEndDate ? formatDate(asset.warrantyEndDate) : '—'}
              </div>
            </div>

            <div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '0.5rem' }}>Assigned Date</div>
              <div style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)' }}>
                {asset.assignedDate ? formatDate(asset.assignedDate) : (asset.deliveryDate ? formatDate(asset.deliveryDate) : '—')}
              </div>
            </div>

            {asset.location && (
              <div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '0.5rem' }}>Location</div>
                <div style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)' }}>{asset.location}</div>
              </div>
            )}

            {asset.remarks && (
              <div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '0.5rem' }}>Remarks</div>
                <div style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)' }}>{asset.remarks}</div>
              </div>
            )}
          </div>

          <div style={{ marginTop: '2rem', padding: '1.5rem', background: 'var(--bg-secondary)', borderRadius: '8px', border: '1px solid var(--border)' }}>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>🔐 Verification Source</div>
            <div style={{ fontSize: '14px', color: 'var(--text-primary)', fontWeight: 500 }}>NCR Railway IT Asset Portal</div>
          </div>
        </div>
      </div>
    </div>
  );
}
