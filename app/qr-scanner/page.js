'use client';

import { useState, useRef, useEffect } from 'react';
import jsQR from 'jsqr';
import { fetchAssets } from '@/lib/api';
import Breadcrumb from '@/components/layout/Breadcrumb';

export default function QRScannerPage() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [scanning, setScanning] = useState(false);
  const [scannedData, setScannedData] = useState(null);
  const [asset, setAsset] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!scanning) return;

    const startCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch {
        setError('Unable to access camera. Please allow camera permissions.');
        setScanning(false);
      }
    };

    startCamera();

    return () => {
      if (videoRef.current?.srcObject) {
        videoRef.current.srcObject.getTracks().forEach((track) => track.stop());
      }
    };
  }, [scanning]);

  useEffect(() => {
    if (!scanning || !videoRef.current) return;

    const interval = setInterval(() => {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (!canvas || !video) return;

      const context = canvas.getContext('2d');
      if (!context) return;

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(imageData.data, imageData.width, imageData.height);

      if (code) {
        setScannedData(code.data);
        setScanning(false);
      }
    }, 100);

    return () => clearInterval(interval);
  }, [scanning]);

  useEffect(() => {
    if (!scannedData) return;

    const fetchAssetDetails = async () => {
      setLoading(true);
      setError('');
      try {
        const assetIdMatch = scannedData.match(/ASSET:([^|]+)/);
        if (!assetIdMatch) {
          setError('Invalid QR code format.');
          return;
        }

        const assetId = assetIdMatch[1];
        const allAssets = await fetchAssets();
        const foundAsset = allAssets.find((a) => a.assetId === assetId);

        if (foundAsset) {
          setAsset(foundAsset);
        } else {
          setError(`Asset ${assetId} not found.`);
        }
      } catch {
        setError('Failed to fetch asset details.');
      } finally {
        setLoading(false);
      }
    };

    fetchAssetDetails();
  }, [scannedData]);

  function handleRetry() {
    setScannedData(null);
    setAsset(null);
    setError('');
    setScanning(true);
  }

  return (
    <>
      <Breadcrumb crumbs={[{ label: 'QR Scanner' }]} />
      <div className="page-wrapper">
        <div className="page-header">
          <div className="page-header-left">
            <h1>QR Code Scanner</h1>
            <p>Scan asset certificates to verify details</p>
          </div>
        </div>

        <div style={{ maxWidth: 600, margin: '0 auto' }}>
          {!scanning && !scannedData ? (
            <div className="empty-state" style={{ padding: '3rem' }}>
              <div className="empty-state-icon">📱</div>
              <h3>Start Scanning</h3>
              <p>Click the button below to enable your camera and scan an asset certificate QR code.</p>
              <button className="btn btn-primary" onClick={() => setScanning(true)}>
                Enable Camera
              </button>
            </div>
          ) : scanning ? (
            <div style={{ marginBottom: '2rem' }}>
              <video
                ref={videoRef}
                autoPlay
                style={{
                  width: '100%',
                  borderRadius: '12px',
                  border: '2px solid var(--border)',
                  marginBottom: '1rem',
                }}
              />
              <canvas ref={canvasRef} style={{ display: 'none' }} />
              <button className="btn btn-secondary" onClick={() => setScanning(false)} style={{ width: '100%' }}>
                Cancel Scanning
              </button>
              {error && <div className="form-error" style={{ marginTop: '1rem' }}>{error}</div>}
            </div>
          ) : null}

          {loading && (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem' }}>
              <div className="spinner" />
            </div>
          )}

          {asset && (
            <div style={{ marginTop: '2rem' }}>
              <div className="section-header" style={{ marginBottom: '1.5rem' }}>
                <div className="section-title">Asset Details</div>
              </div>

              <div className="inventory-table-card">
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <div className="certificate-label">Asset ID</div>
                    <div className="certificate-value">{asset.assetId}</div>
                  </div>
                  <div>
                    <div className="certificate-label">Asset Type</div>
                    <div className="certificate-value">{asset.assetType}</div>
                  </div>
                  <div>
                    <div className="certificate-label">Serial Number</div>
                    <div className="certificate-value">{asset.serialNumber || '—'}</div>
                  </div>
                  <div>
                    <div className="certificate-label">Department</div>
                    <div className="certificate-value">{asset.department || 'Unassigned'}</div>
                  </div>
                  <div>
                    <div className="certificate-label">Assigned To</div>
                    <div className="certificate-value">{asset.assignedTo || '—'}</div>
                  </div>
                  <div>
                    <div className="certificate-label">Status</div>
                    <div className="certificate-value" style={{ textTransform: 'capitalize' }}>
                      {asset.status || 'Unknown'}
                    </div>
                  </div>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <div className="certificate-label">Warranty End Date</div>
                    <div className="certificate-value">{asset.warrantyEndDate || '—'}</div>
                  </div>
                </div>

                <button className="btn btn-primary" onClick={handleRetry} style={{ marginTop: '1.5rem', width: '100%' }}>
                  Scan Another Certificate
                </button>
              </div>
            </div>
          )}

          {error && !loading && !scanning && (
            <div className="form-error" style={{ marginTop: '1rem', padding: '1rem', borderRadius: '8px' }}>
              {error}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
