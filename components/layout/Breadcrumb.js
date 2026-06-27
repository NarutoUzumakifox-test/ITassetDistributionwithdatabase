'use client';

import Link from 'next/link';

export default function Breadcrumb({ crumbs }) {
  return (
    <div className="breadcrumb-bar">
      {crumbs.map((crumb, i) => {
        const isLast = i === crumbs.length - 1;
        return (
          <div key={i} className={`breadcrumb-item${isLast ? ' current' : ''}`}>
            {i > 0 && <span className="breadcrumb-sep">›</span>}
            {!isLast && crumb.href ? (
              <a href={crumb.href}>{crumb.label}</a>
            ) : (
              <span>{crumb.label}</span>
            )}
          </div>
        );
      })}
    </div>
  );
}
