'use client';

import { useEffect, useMemo, useState, useRef } from 'react';
import QRCode from 'qrcode';
import { certificateSchema } from '@/lib/certificateValidation';
import { formatDate } from '@/lib/utils';
import { updateAsset } from '@/lib/api';

const EMPTY_FORM = {
  fullName: '',
  designation: '',
  department: '',
  phoneNumber: '',
  email: '',
  assetId: '',
};

function toErrorMap(zodError) {
  return zodError.issues.reduce((acc, issue) => {
    const key = issue.path[0];
    if (key && !acc[key]) acc[key] = issue.message;
    return acc;
  }, {});
}

export default function CertificateModal({ isOpen, onClose, assets, onToast }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [certificate, setCertificate] = useState(null);
  const [downloading, setDownloading] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState(null);
  const qrCanvasRef = useRef(null);

  useEffect(() => {
    if (!isOpen) {
      setForm(EMPTY_FORM);
      setErrors({});
      setCertificate(null);
      setDownloading(false);
      setQrDataUrl(null);
    }
  }, [isOpen]);

  useEffect(() => {
    if (certificate && typeof window !== 'undefined') {
      const qrValue = `${window.location.origin}/verify?assetId=${certificate.asset.assetId}`;
      QRCode.toDataURL(qrValue, { width: 100, margin: 1, color: { dark: '#000000', light: '#FFFFFF' } })
        .then(url => setQrDataUrl(url))
        .catch(err => console.error('QR Code generation error:', err));
    }
  }, [certificate]);

  const sortedAssets = useMemo(() => {
    return [...assets].sort((a, b) => a.assetId.localeCompare(b.assetId));
  }, [assets]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  }

  function handleGenerate(e) {
    e.preventDefault();

    const parsed = certificateSchema.safeParse(form);
    if (!parsed.success) {
      setErrors(toErrorMap(parsed.error));
      return;
    }

    const selectedAsset = assets.find((asset) => asset.assetId === form.assetId);
    if (!selectedAsset) {
      setErrors({ assetId: 'Selected asset not found. Please pick another asset.' });
      return;
    }

    const generatedAt = new Date().toISOString();
    const assignedOn = selectedAsset.assignedDate || selectedAsset.deliveryDate || selectedAsset.createdAt;

    const certData = {
      ...parsed.data,
      generatedAt,
      assignedOn,
      certificateId: `CERT-${Date.now()}-${selectedAsset.assetId}`,
      asset: selectedAsset,
    };

    setCertificate(certData);
    setErrors({});

    // Persist assignee details back to the asset record
    updateAsset(selectedAsset.assetId, {
      ...selectedAsset,
      assignedTo:   parsed.data.fullName,
      designation:  parsed.data.designation,
      email:        parsed.data.email,
      phoneNumber:  parsed.data.phoneNumber,
      assignedDate: generatedAt,
      status:       'assigned',
    }).catch(() => {
      // Non-blocking — certificate still shows even if persist fails
    });
  }

  function handlePrint() {
    const certificateNode = document.getElementById('certificate-preview');
    if (!certificateNode) {
      onToast?.('Certificate preview is not ready yet', 'error');
      return;
    }

    const printWindow = window.open('', '_blank', 'width=1024,height=768');
    if (!printWindow) {
      onToast?.('Unable to open print window. Please enable popups and try again.', 'error');
      return;
    }

    printWindow.document.write(`
      <html>
        <head>
          <title>Asset Allocation Certificate</title>
          <style>
            body { font-family: Inter, Arial, sans-serif; margin: 24px; color: #111827; }
            .certificate-preview { border: 2px solid #0f172a; border-radius: 12px; padding: 24px; }
            .certificate-title { text-align: center; font-size: 28px; font-weight: 700; margin: 0 0 12px; }
            .certificate-subtitle { text-align: center; margin: 0 0 24px; color: #4b5563; }
            .certificate-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px 24px; margin-bottom: 20px; }
            .certificate-item { border-bottom: 1px dashed #cbd5e1; padding-bottom: 6px; }
            .certificate-label { font-size: 12px; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; }
            .certificate-value { font-size: 14px; font-weight: 600; margin-top: 4px; }
            .certificate-footer { margin-top: 28px; display: flex; justify-content: space-between; align-items: flex-end; }
            .signature-line { border-top: 1px solid #0f172a; width: 220px; padding-top: 6px; text-align: center; font-size: 12px; }
          </style>
        </head>
        <body>${certificateNode.outerHTML}</body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
    printWindow.close();
  }

  async function handleDownloadPdf() {
    const certificateNode = document.getElementById('certificate-preview');
    if (!certificateNode) {
      onToast?.('Certificate preview is not ready yet', 'error');
      return;
    }

    try {
      setDownloading(true);
      const html2pdfModule = await import('html2pdf.js');
      const html2pdf = html2pdfModule.default;

      await html2pdf()
        .set({
          margin: [12, 12, 12, 12],
          filename: `${certificate.certificateId}.pdf`,
          image: { type: 'jpeg', quality: 0.98 },
          html2canvas: { scale: 2, useCORS: true },
          jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
        })
        .from(certificateNode)
        .save();

      onToast?.('Certificate PDF downloaded successfully', 'success');
    } catch {
      onToast?.('Failed to download PDF. Please try again.', 'error');
    } finally {
      setDownloading(false);
    }
  }

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 920 }} role="dialog" aria-modal="true" aria-labelledby="certificate-modal-title">
        <div className="modal-header">
          <div className="modal-title" id="certificate-modal-title">Generate E-Certificate</div>
          <button className="modal-close" onClick={onClose} aria-label="Close modal">✕</button>
        </div>

        <form onSubmit={handleGenerate}>
          <div className="modal-body" style={{ display: 'grid', gap: '1.25rem' }}>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label" htmlFor="fullName">Full Name <span className="required">*</span></label>
                <input id="fullName" name="fullName" className="form-input" value={form.fullName} onChange={handleChange} />
                {errors.fullName && <span className="form-error">{errors.fullName}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="designation">Designation <span className="required">*</span></label>
                <input id="designation" name="designation" className="form-input" value={form.designation} onChange={handleChange} />
                {errors.designation && <span className="form-error">{errors.designation}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="department">Department <span className="required">*</span></label>
                <input id="department" name="department" className="form-input" value={form.department} onChange={handleChange} />
                {errors.department && <span className="form-error">{errors.department}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="phoneNumber">Phone Number <span className="required">*</span></label>
                <input id="phoneNumber" name="phoneNumber" className="form-input" value={form.phoneNumber} onChange={handleChange} placeholder="e.g. +91 9876543210" />
                {errors.phoneNumber && <span className="form-error">{errors.phoneNumber}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="email">Email ID <span className="required">*</span></label>
                <input id="email" name="email" type="email" className="form-input" value={form.email} onChange={handleChange} placeholder="name@example.com" />
                {errors.email && <span className="form-error">{errors.email}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="assetId">Select Asset <span className="required">*</span></label>
                <select id="assetId" name="assetId" className="form-select" value={form.assetId} onChange={handleChange}>
                  <option value="">Choose an asset</option>
                  {sortedAssets.map((asset) => (
                    <option key={asset.assetId} value={asset.assetId}>
                      {asset.assetId} — {asset.assetType} ({asset.department || 'Unassigned'})
                    </option>
                  ))}
                </select>
                {errors.assetId && <span className="form-error">{errors.assetId}</span>}
              </div>
            </div>

            <div>
              <button type="submit" className="btn btn-primary">Generate Certificate Preview</button>
            </div>

            {certificate && (
              <div>
                <div id="certificate-preview" className="certificate-preview">
                  <h2 className="certificate-title">Asset Allocation Certificate</h2>
                  <p className="certificate-subtitle">This certifies that the following asset has been allocated to the employee listed below.</p>

                  <div className="certificate-grid">
                    <div className="certificate-item"><div className="certificate-label">Full Name</div><div className="certificate-value">{certificate.fullName}</div></div>
                    <div className="certificate-item"><div className="certificate-label">Designation</div><div className="certificate-value">{certificate.designation}</div></div>
                    <div className="certificate-item"><div className="certificate-label">Department</div><div className="certificate-value">{certificate.department}</div></div>
                    <div className="certificate-item"><div className="certificate-label">Phone Number</div><div className="certificate-value">{certificate.phoneNumber}</div></div>
                    <div className="certificate-item"><div className="certificate-label">Email ID</div><div className="certificate-value">{certificate.email}</div></div>
                    <div className="certificate-item"><div className="certificate-label">Asset Name</div><div className="certificate-value">{certificate.asset.assetType}</div></div>
                    <div className="certificate-item"><div className="certificate-label">Asset ID</div><div className="certificate-value">{certificate.asset.assetId}</div></div>
                    <div className="certificate-item"><div className="certificate-label">Serial Number</div><div className="certificate-value">{certificate.asset.serialNumber || '—'}</div></div>
                    <div className="certificate-item"><div className="certificate-label">Assigned Date</div><div className="certificate-value">{formatDate(certificate.assignedOn)}</div></div>
                    <div className="certificate-item"><div className="certificate-label">Generated Date</div><div className="certificate-value">{formatDate(certificate.generatedAt)}</div></div>
                    <div className="certificate-item" style={{ gridColumn: '1 / -1' }}><div className="certificate-label">Certificate ID</div><div className="certificate-value">{certificate.certificateId}</div></div>
                  </div>

                  <div className="certificate-footer">
                    <div>
                      <div className="certificate-label">Organization Name</div>
                      <div className="certificate-value">NCR Railway IT Department</div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                      <div style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Verification QR Code</div>
                      {qrDataUrl && <img src={qrDataUrl} alt="QR Code" style={{ border: '1px solid #e2e8f0' }} />}
                    </div>
                    <div className="signature-line">Authorized Signature</div>
                  </div>
                </div>

                <div className="certificate-actions">
                  <button type="button" className="btn btn-secondary" onClick={handlePrint}>Print</button>
                  <button type="button" className="btn btn-primary" onClick={handleDownloadPdf} disabled={downloading}>
                    {downloading ? 'Downloading PDF...' : 'Download as PDF'}
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Close</button>
          </div>
        </form>
      </div>
    </div>
  );
}
