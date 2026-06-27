export default function ConfirmDialog({ isOpen, asset, onConfirm, onCancel, loading }) {
  if (!isOpen) return null;
  return (
    <div className="modal-overlay">
      <div className="confirm-dialog">
        <div className="confirm-dialog-icon">⚠️</div>
        <h3>Delete Asset?</h3>
        <p>
          Are you sure you want to delete <strong>{asset?.assetId}</strong>?<br />
          This action cannot be undone.
        </p>
        <div className="confirm-actions">
          <button className="btn btn-secondary" onClick={onCancel} disabled={loading}>
            Cancel
          </button>
          <button
            className="btn btn-danger"
            onClick={onConfirm}
            disabled={loading}
            id="confirm-delete-btn"
          >
            {loading ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}
