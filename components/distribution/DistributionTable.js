'use client';

import { useState, useEffect, useRef } from 'react';
import { ASSET_TYPES, DEPARTMENTS } from '@/lib/constants';
import NumberInput from '@/components/ui/NumberInput';

/**
 * @typedef {Object} DistributionTableProps
 * @property {{department: string, assetType: string}[]} assets 
 * @property {Record<string, {
 *   demandReceived?: Record<string, number>,
 *   assetPurchased?: Record<string, number>
 * }>} demandData 
 * @property {(dept: string, category: 'demandReceived'|'assetPurchased', type: string, value: number) => void} onDemandChange
 */

function AssigneePopup({ assetList, onClose, anchorRef }) {
  const popupRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (
        popupRef.current &&
        !popupRef.current.contains(e.target) &&
        anchorRef.current &&
        !anchorRef.current.contains(e.target)
      ) {
        onClose();
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose, anchorRef]);

  return (
    <div className="assignee-popup" ref={popupRef}>
      <div className="assignee-popup-header">
        <span className="assignee-popup-title">Assigned Assets</span>
        <button className="assignee-popup-close" onClick={onClose}>✕</button>
      </div>
      <div className="assignee-popup-list">
        {assetList.map((asset, idx) => (
          <div key={asset.assetId} className="assignee-popup-item">
            {assetList.length > 1 && (
              <div className="assignee-popup-index">#{idx + 1}</div>
            )}
            <div className="assignee-popup-asset-id">{asset.assetId}</div>

            {asset.assignedTo ? (
              <div className="assignee-popup-details">
                <div className="assignee-popup-row">
                  <span className="assignee-popup-label"> Name</span>
                  <span className="assignee-popup-value">{asset.assignedTo}</span>
                </div>
                {asset.designation && (
                  <div className="assignee-popup-row">
                    <span className="assignee-popup-label">Designation</span>
                    <span className="assignee-popup-value">{asset.designation}</span>
                  </div>
                )}
                {asset.department && (
                  <div className="assignee-popup-row">
                    <span className="assignee-popup-label">Department</span>
                    <span className="assignee-popup-value">{asset.department}</span>
                  </div>
                )}
                {asset.phoneNumber && (
                  <div className="assignee-popup-row">
                    <span className="assignee-popup-label"> Phone</span>
                    <span className="assignee-popup-value">{asset.phoneNumber}</span>
                  </div>
                )}
                {asset.email && (
                  <div className="assignee-popup-row">
                    <span className="assignee-popup-label">Email</span>
                    <span className="assignee-popup-value assignee-popup-email">{asset.email}</span>
                  </div>
                )}
                {asset.assignedDate && (
                  <div className="assignee-popup-row">
                    <span className="assignee-popup-label">Assigned</span>
                    <span className="assignee-popup-value">
                      {new Date(asset.assignedDate).toLocaleDateString('en-GB', {
                        day: '2-digit', month: 'short', year: 'numeric',
                      })}
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <div className="assignee-popup-no-cert">
                No certificate generated yet.
              </div>
            )}
            {idx < assetList.length - 1 && <div className="assignee-popup-divider" />}
          </div>
        ))}
      </div>
    </div>
  );
}

function AssignedCell({ dept, type, assets }) {
  const matchingAssets = assets.filter(
    (a) => a.department === dept && a.assetType === type,
  );
  const count = matchingAssets.length;

  const [open, setOpen] = useState(false);
  const btnRef = useRef(null);

  if (count === 0) {
    return (
      <td className="td-auto td-assigned">
        <span className="count-pill zero">{count}</span>
      </td>
    );
  }

  return (
    <td className="td-auto td-assigned" style={{ position: 'relative' }}>
      <button
        ref={btnRef}
        className="count-pill has-count assigned-pill-btn"
        onClick={() => setOpen((o) => !o)}
        title={`Click to view ${count} assigned asset(s)`}
        aria-label={`View assigned ${type} assets for ${dept}`}
      >
        {count}
      </button>
      {open && (
        <AssigneePopup
          assetList={matchingAssets}
          onClose={() => setOpen(false)}
          anchorRef={btnRef}
        />
      )}
    </td>
  );
}

/**
 * @param {DistributionTableProps} props
 */
export default function DistributionTable({ assets, demandData, onDemandChange }) {
  const activeDepts = DEPARTMENTS;
  const getCount = (dept, type) =>
    assets.filter((a) => a.department === dept && a.assetType === type).length;
  const getValue = (dept, category, type) =>
    Math.max(
      0,
      Number.parseInt(`${demandData?.[dept]?.[category]?.[type] ?? 0}`, 10) || 0,
    );

  return (
    <div className="distribution-section">
      <div className="section-header">
        <div className="section-title">
          Asset Distribution
          <span className="badge">{activeDepts.length} departments</span>
        </div>
      </div>

      <div className="distribution-table-wrapper">
        <table className="distribution-table dist-table-new" id="distribution-table">
          <thead>
            {/* Row 1: Group headers */}
            <tr className="group-header-row">
              <th rowSpan={2} className="th-dept">Department</th>

              <th colSpan={4} className="th-group th-group-demand">
                Demand Received
              </th>
              <th colSpan={4} className="th-group th-group-purchased">
                Assets Received Purchased
              </th>
              <th colSpan={4} className="th-group th-group-assigned">
                Assigned Asset
              </th>
              <th colSpan={4} className="th-group th-group-remaining">
                Remaining Asset
              </th>
            </tr>

            {/* Row 2: Asset-type sub-headers */}
            <tr className="sub-header-row">
              {/* Demand Received */}
              {ASSET_TYPES.map((t) => (
                <th key={`dr-${t}`} className="th-sub th-sub-demand">{t}</th>
              ))}
              {/* Asset Purchased */}
              {ASSET_TYPES.map((t) => (
                <th key={`ap-${t}`} className="th-sub th-sub-purchased">{t}</th>
              ))}
              {/* Assigned */}
              {ASSET_TYPES.map((t) => (
                <th key={`aa-${t}`} className="th-sub th-sub-assigned">{t}</th>
              ))}
              {/* Remaining */}
              {ASSET_TYPES.map((t) => (
                <th key={`ra-${t}`} className="th-sub th-sub-remaining">{t}</th>
              ))}
            </tr>
          </thead>

          <tbody>
            {activeDepts.map((dept, rowIdx) => (
              <tr key={dept} className={`dept-row-flat ${rowIdx % 2 === 0 ? 'row-even' : 'row-odd'}`}>
                {/* Department name */}
                <td className="td-dept">
                  <div className="dept-name-flat">{dept}</div>
                </td>

                {/*Demand Received*/}
                {ASSET_TYPES.map((type) => (
                  <td key={`dr-${type}`} className="td-input td-demand">
                    <NumberInput
                      className="input-demanded"
                      value={getValue(dept, 'demandReceived', type)}
                      onChange={(value) =>
                        onDemandChange(dept, 'demandReceived', type, value)
                      }
                      ariaLabel={`Demand Received ${type} for ${dept}`}
                    />
                  </td>
                ))}

                {/*Asset Received Purchased*/}
                {ASSET_TYPES.map((type) => (
                  <td key={`ap-${type}`} className="td-input td-purchased">
                    <NumberInput
                      className="input-supplied"
                      value={getValue(dept, 'assetPurchased', type)}
                      onChange={(value) =>
                        onDemandChange(dept, 'assetPurchased', type, value)
                      }
                      ariaLabel={`Asset Purchased ${type} for ${dept}`}
                    />
                  </td>
                ))}

                {/*Assigned Asset*/}
                {ASSET_TYPES.map((type) => (
                  <AssignedCell
                    key={`aa-${type}`}
                    dept={dept}
                    type={type}
                    assets={assets}
                  />
                ))}

                {/*Remaining Asset*/}
                {ASSET_TYPES.map((type) => {
                  const purchased = getValue(dept, 'assetPurchased', type);
                  const assigned = getCount(dept, type);
                  const remaining = purchased - assigned;
                  const isNeg = remaining < 0;
                  const isPos = remaining > 0;
                  return (
                    <td key={`ra-${type}`} className="td-auto td-remaining">
                      <span
                        className={`count-pill ${isNeg
                          ? 'pill-negative'
                          : isPos
                            ? 'pill-positive'
                            : 'zero'
                          }`}
                      >
                        {remaining}
                      </span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>

          {/* Footer totals row */}
          <tfoot>
            <tr className="totals-row">
              <td className="td-dept td-totals-label">TOTAL</td>

              {/* Demand Received totals */}
              {ASSET_TYPES.map((type) => {
                const total = activeDepts.reduce(
                  (sum, d) => sum + getValue(d, 'demandReceived', type),
                  0,
                );
                return (
                  <td key={`dr-total-${type}`} className="td-total-cell td-demand">
                    <span className="total-pill">{total}</span>
                  </td>
                );
              })}

              {/* Asset Purchased totals */}
              {ASSET_TYPES.map((type) => {
                const total = activeDepts.reduce(
                  (sum, d) => sum + getValue(d, 'assetPurchased', type),
                  0,
                );
                return (
                  <td key={`ap-total-${type}`} className="td-total-cell td-purchased">
                    <span className="total-pill">{total}</span>
                  </td>
                );
              })}

              {/* Assigned totals */}
              {ASSET_TYPES.map((type) => {
                const total = activeDepts.reduce(
                  (sum, d) => sum + getCount(d, type),
                  0,
                );
                return (
                  <td key={`aa-total-${type}`} className="td-total-cell td-assigned">
                    <span className="total-pill">{total}</span>
                  </td>
                );
              })}

              {/* Remaining totals */}
              {ASSET_TYPES.map((type) => {
                const total = activeDepts.reduce((sum, d) => {
                  const purchased = getValue(d, 'assetPurchased', type);
                  const assigned = getCount(d, type);
                  return sum + (purchased - assigned);
                }, 0);
                return (
                  <td key={`ra-total-${type}`} className="td-total-cell td-remaining">
                    <span className={`total-pill ${total < 0 ? 'pill-negative' : total > 0 ? 'pill-positive' : ''}`}>
                      {total}
                    </span>
                  </td>
                );
              })}
            </tr>
          </tfoot>
        </table>

        <div className="dist-total">
          Total Assets in System: {assets.length}&nbsp;|&nbsp;
          Departments: {activeDepts.length}
        </div>
      </div>
    </div>
  );
}
