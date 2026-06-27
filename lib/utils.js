export function isWarrantyActive(endDate) {
  return new Date(endDate) >= new Date();
}

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function daysUntilExpiry(endDate) {
  const diff = new Date(endDate) - new Date();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export function getTypeClass(type) {
  return (
    { PC: 'type-pc', Printer: 'type-printer', UPS: 'type-ups', Antivirus: 'type-antivirus' }[
      type
    ] || 'type-pc'
  );
}

export function getWarrantyStatus(endDate) {
  const days = daysUntilExpiry(endDate);
  if (days < 0) return 'expired';
  if (days <= 30) return 'critical';
  if (days <= 60) return 'warning';
  if (days <= 90) return 'monitor';
  return 'active';
}
