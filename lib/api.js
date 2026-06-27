const BASE = '';

export async function fetchAssets(filters = {}) {
  const params = new URLSearchParams();
  if (filters.search) params.set('search', filters.search);
  if (filters.type) params.set('type', filters.type);
  if (filters.department) params.set('department', filters.department);
  if (filters.warrantyStatus) params.set('warrantyStatus', filters.warrantyStatus);
  const res = await fetch(`${BASE}/api/assets?${params}`);
  const json = await res.json();
  if (!json.success) throw new Error(json.error || 'Failed to fetch assets');
  return json.data;
}

export async function createAsset(body) {
  const res = await fetch(`${BASE}/api/assets`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const json = await res.json();
  if (!json.success) throw new Error(json.error || 'Failed to create asset');
  return json.data;
}

export async function updateAsset(id, body) {
  const res = await fetch(`${BASE}/api/assets/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const json = await res.json();
  if (!json.success) throw new Error(json.error || 'Failed to update asset');
  return json.data;
}

export async function deleteAsset(id) {
  const res = await fetch(`${BASE}/api/assets/${id}`, { method: 'DELETE' });
  const json = await res.json();
  if (!json.success) throw new Error(json.error || 'Failed to delete asset');
  return true;
}

export async function fetchDemands() {
  const res = await fetch(`${BASE}/api/demands`);
  const json = await res.json();
  if (!json.success) throw new Error(json.error || 'Failed to fetch demands');
  return json.data;
}

export async function saveDemands(data) {
  const res = await fetch(`${BASE}/api/demands`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const json = await res.json();
  if (!json.success) throw new Error(json.error || 'Failed to save demands');
  return true;
}

export async function assignAsset(assetId, data) {
  const res = await fetch(`${BASE}/api/assets/${assetId}/assign`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const json = await res.json();
  if (!json.success) throw new Error(json.error || 'Failed to assign asset');
  return true;
}
