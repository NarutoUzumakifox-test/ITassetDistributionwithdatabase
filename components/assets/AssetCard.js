import { isWarrantyActive, formatDate, daysUntilExpiry, getTypeClass } from '@/lib/utils';

export default function AssetCard({ asset, onEdit, onDelete }) {
  const active = isWarrantyActive(asset.warrantyEndDate);
  const days = daysUntilExpiry(asset.warrantyEndDate);

}
