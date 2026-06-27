'use client';

import { useState, useEffect } from 'react';
import { ASSET_TYPES } from '@/lib/constants';

const EMPTY_FORM = {
  assetType: 'PC',
  brand: '',
  serialNumber: '',
  processor: '',
  deliveryDate: '',
  purchaseDate: '',
  warrantyStartDate: '',
  warrantyEndDate: '',
  department: '', // Hidden 
};

export default function AssetModal({
  isOpen,
  onClose,
  onSubmit,
  editAsset,
  loading,
}) {
  const isEdit = !!editAsset;
  const today = new Date().toISOString().split('T')[0];

  const [form, setForm] = useState({
    ...EMPTY_FORM,
    purchaseDate: today,
    warrantyStartDate: today,
  });

  useEffect(() => {
    if (isOpen) {
      if (editAsset) {
        setForm({
          assetType: editAsset.assetType,
          brand: editAsset.brand,
          serialNumber: editAsset.serialNumber,
          processor: editAsset.processor || '',
          deliveryDate: editAsset.deliveryDate || '',
          purchaseDate: editAsset.purchaseDate || '',
          warrantyStartDate: editAsset.warrantyStartDate || '',
          warrantyEndDate: editAsset.warrantyEndDate || '',
          department: editAsset.department || '',
        });
      } else {
        setForm({
          ...EMPTY_FORM,
          purchaseDate: today,
          warrantyStartDate: today,
        });
      }
    }
  }, [isOpen, editAsset, today]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  function handleSubmit(e) {
    e.preventDefault();

    onSubmit({
      ...form,
      department: form.department || '',
    });
  }

  if (!isOpen) return null;

  const prefixMap = {
    PC: 'PC',
    Printer: 'PR',
    UPS: 'UPS',
    Antivirus: 'AV',
  };

  const autoIdPreview = isEdit
    ? editAsset.assetId
    : `Auto-generated (${prefixMap[form.assetType] || 'ASSET'}-XXX)`;

  return (
    <div
      className="modal-overlay"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <div className="modal-header">
          <div className="modal-title" id="modal-title">
            {isEdit ? 'Edit Asset' : 'Add New Asset'}
          </div>

          <button
            className="modal-close"
            onClick={onClose}
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-grid">
              {/* Asset ID */}
              <div className="form-group full-width">
                <label className="form-label">Asset ID</label>
                <input
                  className="form-input"
                  value={autoIdPreview}
                  disabled
                  readOnly
                />
                <span className="form-hint">
                  Asset ID is auto-generated based on type
                </span>
              </div>

              <hr className="form-divider" />

              {/* Asset Type */}
              <div className="form-group">
                <label className="form-label" htmlFor="assetType">
                  Asset Type <span className="required">*</span>
                </label>

                <select
                  id="assetType"
                  name="assetType"
                  className="form-select"
                  value={form.assetType}
                  onChange={handleChange}
                  required
                  disabled={isEdit}
                >
                  {ASSET_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>

                {isEdit && (
                  <span className="form-hint">
                    Asset type cannot be changed
                  </span>
                )}
              </div>

              {/* Brand */}
              <div className="form-group">
                <label className="form-label" htmlFor="brand">
                  Brand <span className="required">*</span>
                </label>

                <input
                  id="brand"
                  name="brand"
                  type="text"
                  className="form-input"
                  value={form.brand}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* Serial Number */}
              <div className="form-group">
                <label className="form-label" htmlFor="serialNumber">
                  Serial Number <span className="required">*</span>
                </label>

                <input
                  id="serialNumber"
                  name="serialNumber"
                  type="text"
                  className="form-input"
                  value={form.serialNumber}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* Processor */}
              <div className="form-group full-width">
                <label className="form-label" htmlFor="processor">
                  Processor
                </label>

                <input
                  id="processor"
                  name="processor"
                  type="text"
                  className="form-input"
                  value={form.processor}
                  onChange={handleChange}
                />
              </div>

              <hr className="form-divider" />

              {/* Purchase Date */}
              <div className="form-group">
                <label className="form-label" htmlFor="purchaseDate">
                  Purchase Date <span className="required">*</span>
                </label>

                <input
                  id="purchaseDate"
                  name="purchaseDate"
                  type="date"
                  className="form-input"
                  value={form.purchaseDate}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* Delivery Date */}
              <div className="form-group">
                <label className="form-label" htmlFor="deliveryDate">
                  Delivery Date <span className="required">*</span>
                </label>

                <input
                  id="deliveryDate"
                  name="deliveryDate"
                  type="date"
                  className="form-input"
                  value={form.deliveryDate}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* Warranty Start Date */}
              <div className="form-group">
                <label className="form-label" htmlFor="warrantyStartDate">
                  Warranty Start Date <span className="required">*</span>
                </label>

                <input
                  id="warrantyStartDate"
                  name="warrantyStartDate"
                  type="date"
                  className="form-input"
                  value={form.warrantyStartDate}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* Warranty End Date*/}
              <div className="form-group">
                <label className="form-label" htmlFor="warrantyEndDate">
                  Warranty End Date <span className="required">*</span>
                </label>

                <input
                  id="warrantyEndDate"
                  name="warrantyEndDate"
                  type="date"
                  className="form-input"
                  value={form.warrantyEndDate}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              id="modal-submit-btn"
            >
              {loading
                ? 'Saving...'
                : isEdit
                  ? 'Update Asset'
                  : 'Add Asset'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}