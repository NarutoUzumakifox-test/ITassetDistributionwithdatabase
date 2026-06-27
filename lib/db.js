import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

// Helper: convert DD-MM-YYYY (Excel format) to YYYY-MM-DD (MySQL format)
function convertDateFormat(dateStr) {
  if (!dateStr) return null;
  // Already YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr;
  // Excel format: DD-MM-YYYY
  const match = dateStr.match(/^(\d{2})-(\d{2})-(\d{4})$/);
  if (match) {
    const [, day, month, year] = match;
    return `${year}-${month}-${day}`;
  }
  // Excel format: DD/MM/YYYY
  const match2 = dateStr.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (match2) {
    const [, day, month, year] = match2;
    return `${year}-${month}-${day}`;
  }
  return dateStr;
}

// Assets CSV sync
async function syncAssetsCSV() {
  try {
    const [rows] = await pool.query('SELECT * FROM assign_asset ORDER BY created_at DESC');

    const headers = ['Asset ID','Asset Type','Brand','Serial Number','Processor','Department','Purchase Date','Delivery Date','Warranty Start','Warranty End','Created At','Assigned To','Assigned Date','Is Assigned'];

    const csvRows = rows.map(row =>
      [
      row.asset_id,
      row.asset_type,
      row.brand || '',
      row.serial_number || '',
      row.processor || '',
      row.department || '',
      row.purchase_date ? row.purchase_date.toISOString().split('T')[0] : '',
      row.delivery_date ? row.delivery_date.toISOString().split('T')[0] : '',
      row.warranty_start_date ? row.warranty_start_date.toISOString().split('T')[0] : '',
      row.warranty_end_date ? row.warranty_end_date.toISOString().split('T')[0] : '',
      row.created_at ? row.created_at.toISOString().replace('T', ' ').replace('.000Z', '') : '',
      row.assigned_to || '',
      row.assigned_date ? row.assigned_date.toISOString().split('T')[0] : '',
      row.is_assigned ? '1' : '0',
    ].join(','));

    const csv = [headers.join(','), ...csvRows].join('\n');
    const ASSETS_CSV_PATH = path.join(process.cwd(), 'data', 'assets_data.csv');
    fs.writeFileSync(ASSETS_CSV_PATH, csv, 'utf8');
    console.log('✅ Assets CSV updated');
  } catch (err) {
    console.error('❌ Assets CSV sync failed:', err.message);
  }
}

// Demands CSV sync
async function syncDemandsCSV() {
  try {
    const [rows] = await pool.query('SELECT * FROM demands ORDER BY department, category, sub_category, asset_type');

    const headers = ['Department','Category','Sub Category','Asset Type','Value'];

    const csvRows = rows.map(row => [
      row.department,
      row.category,
      row.sub_category,
      row.asset_type,
      row.value,
    ].join(','));

    const csv = [headers.join(','), ...csvRows].join('\n');
    const DEMANDS_CSV_PATH = path.join(process.cwd(), 'data', 'demands_data.csv');
    fs.writeFileSync(DEMANDS_CSV_PATH, csv, 'utf8');
    console.log('✅ Demands CSV updated');
  } catch (err) {
    console.error('❌ Demands CSV sync failed:', err.message);
  }
}

// Read Assets
export async function readAssets() {
  const [rows] = await pool.query('SELECT * FROM assign_asset ORDER BY created_at DESC');
  return rows.map(row => ({
    assetId: row.asset_id,
    assetType: row.asset_type,
    brand: row.brand,
    serialNumber: row.serial_number,
    processor: row.processor,
    purchaseDate: row.purchase_date?.toISOString().split('T')[0],
    deliveryDate: row.delivery_date?.toISOString().split('T')[0],
    warrantyStartDate: row.warranty_start_date?.toISOString().split('T')[0],
    warrantyEndDate: row.warranty_end_date?.toISOString().split('T')[0],
    department: row.department,
    createdAt: row.created_at,
    assignedTo: row.assigned_to || null,
    assignedDate: row.assigned_date?.toISOString().split('T')[0] || null,
    isAssigned: row.is_assigned ? true : false,
    assignedDesignation: row.assigned_designation || null,
    assignedDepartment: row.assigned_department || null,
    assignedPhone: row.assigned_phone || null,
    assignedEmail: row.assigned_email || null,
  }));
}

// Write Asset
export async function writeAsset(asset) {
  await pool.query(
    `INSERT INTO assign_asset 
      (asset_id, asset_type, brand, serial_number, processor, purchase_date, delivery_date, warranty_start_date, warranty_end_date, department)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      asset.assetId, asset.assetType, asset.brand, asset.serialNumber,
      asset.processor, asset.purchaseDate, asset.deliveryDate,
      asset.warrantyStartDate, asset.warrantyEndDate, asset.department
    ]
  );
  await syncAssetsCSV();
}

// Update Asset
export async function updateAsset(assetId, asset) {
  await pool.query(
    `UPDATE assign_asset SET
      asset_type=?, brand=?, serial_number=?, processor=?,
      purchase_date=?, delivery_date=?, warranty_start_date=?, warranty_end_date=?, department=?
     WHERE asset_id=?`,
    [
      asset.assetType, asset.brand, asset.serialNumber, asset.processor,
      asset.purchaseDate, asset.deliveryDate, asset.warrantyStartDate,
      asset.warrantyEndDate, asset.department, assetId
    ]
  );
  await syncAssetsCSV();
}

// Delete Asset
export async function deleteAsset(assetId) {
  await pool.query('DELETE FROM assign_asset WHERE asset_id=?', [assetId]);
  await syncAssetsCSV();
}

// Assign Asset to an employee
export async function assignAsset(assetId, assignData) {
  await pool.query(
    `UPDATE assign_asset SET
      assigned_to=?, assigned_designation=?, assigned_department=?,
      assigned_phone=?, assigned_email=?, assigned_date=?, is_assigned=1
     WHERE asset_id=?`,
    [
      assignData.fullName,
      assignData.designation,
      assignData.department,
      assignData.phoneNumber,
      assignData.email,
      assignData.assignedDate || new Date().toISOString().split('T')[0],
      assetId,
    ]
  );
  await syncAssetsCSV();
}

// Generate Asset ID
export function generateAssetId(type, existingAssets) {
  const prefixMap = {
    PC: 'PC',
    Printer: 'PR',
    UPS: 'UPS',
    Antivirus: 'AV',
  };
  const prefix = prefixMap[type] || 'ASSET';
  const same = existingAssets.filter((a) => a.assetType === type);
  const next = same.length + 1;
  return `${prefix}-${String(next).padStart(3, '0')}`;
}

// Read Demands — ab MySQL se
export async function readDemands() {
  try {
    const [rows] = await pool.query('SELECT * FROM demands');
    const result = {};
    rows.forEach(row => {
      if (!result[row.department]) result[row.department] = {};
      if (!result[row.department][row.category]) result[row.department][row.category] = {};
      if (!result[row.department][row.category][row.sub_category]) result[row.department][row.category][row.sub_category] = {};
      result[row.department][row.category][row.sub_category][row.asset_type] = row.value;
    });
    return result;
  } catch {
    return {};
  }
}

// Write Demands — ab MySQL mein
export async function writeDemands(demands) {
  try {
    for (const dept of Object.keys(demands)) {
      for (const category of Object.keys(demands[dept])) {
        for (const subCategory of Object.keys(demands[dept][category])) {
          for (const assetType of Object.keys(demands[dept][category][subCategory])) {
            const value = demands[dept][category][subCategory][assetType];
            await pool.query(
              `INSERT INTO demands (department, category, sub_category, asset_type, value)
               VALUES (?, ?, ?, ?, ?)
               ON DUPLICATE KEY UPDATE value = ?`,
              [dept, category, subCategory, assetType, value, value]
            );
          }
        }
      }
    }
    await syncDemandsCSV();
  } catch (err) {
    console.error('❌ Write demands failed:', err.message);
  }
}

// Sync Assets FROM CSV back to MySQL
export async function syncAssetsFromCSV() {
  const ASSETS_CSV_PATH = path.join(process.cwd(), 'data', 'assets_data.csv');

  if (!fs.existsSync(ASSETS_CSV_PATH)) {
    throw new Error('Assets CSV file not found');
  }

  const content = fs.readFileSync(ASSETS_CSV_PATH, 'utf8');
  const lines = content.trim().split('\n');
  const headers = lines[0].split(',');

  let updatedCount = 0;
  const errors = [];

  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',');
    const row = {};
    headers.forEach((h, idx) => { row[h.trim()] = values[idx]?.trim() || ''; });

    const assetId = row['Asset ID'];
    if (!assetId) continue;

    try {
      await pool.query(
        `UPDATE assign_asset SET
          asset_type=?, brand=?, serial_number=?, processor=?, department=?,
          purchase_date=?, delivery_date=?, warranty_start_date=?, warranty_end_date=?
         WHERE asset_id=?`,
        [
          row['Asset Type'], row['Brand'], row['Serial Number'], row['Processor'], row['Department'],
          convertDateFormat(row['Purchase Date']), convertDateFormat(row['Delivery Date']),
          convertDateFormat(row['Warranty Start']), convertDateFormat(row['Warranty End']),
          assetId
        ]
      );
      updatedCount++;
    } catch (err) {
      errors.push(`Row ${i + 1} (${assetId}): ${err.message}`);
    }
  }

  await syncAssetsCSV();
  return { updatedCount, errors };
}

// Sync Demands FROM CSV back to MySQL
export async function syncDemandsFromCSV() {
  const DEMANDS_CSV_PATH = path.join(process.cwd(), 'data', 'demands_data.csv');

  if (!fs.existsSync(DEMANDS_CSV_PATH)) {
    throw new Error('Demands CSV file not found');
  }

  const content = fs.readFileSync(DEMANDS_CSV_PATH, 'utf8');
  const lines = content.trim().split('\n');
  const headers = lines[0].split(',');

  let updatedCount = 0;
  const errors = [];

  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',');
    const row = {};
    headers.forEach((h, idx) => { row[h.trim()] = values[idx]?.trim() || ''; });

    const { Department, Category, 'Sub Category': SubCategory, 'Asset Type': AssetType, Value } = row;
    if (!Department) continue;

    try {
      await pool.query(
        `INSERT INTO demands (department, category, sub_category, asset_type, value)
         VALUES (?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE value = ?`,
        [Department, Category, SubCategory, AssetType, parseInt(Value) || 0, parseInt(Value) || 0]
      );
      updatedCount++;
    } catch (err) {
      errors.push(`Row ${i + 1}: ${err.message}`);
    }
  }

  await syncDemandsCSV();
  return { updatedCount, errors };
}


// Read Users — MySQL se
export async function readUsers() {
  const [rows] = await pool.query('SELECT * FROM users');
  return rows.map(row => ({
    username: row.username,
    password: row.password,
    createdAt: row.created_at,
  }));
}

// Write New User — MySQL mein
export async function writeUser(username, password) {
  await pool.query(
    'INSERT INTO users (username, password) VALUES (?, ?)',
    [username, password]
  );
}