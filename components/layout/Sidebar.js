'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV_ITEMS = [
  {
    section: 'Overview',
    links: [
      { href: '/', label: 'Asset Inventory', icon: '⊞' },
    ],
  },
  {
    section: 'Assets',
    links: [
      { href: '/assets', label: 'Manage Assets', icon: '🖥' },
    ],
  },
  {
    section: 'Planning',
    links: [
      { href: '/distribution', label: 'Distribution', icon: '📊' },
    ],
  },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sidebar">
      {NAV_ITEMS.map(({ section, links }) => (
        <div key={section}>
          <div className="sidebar-section-label">{section}</div>
          <nav className="sidebar-nav">
            {links.map(({ href, label, icon }) => {
              const isActive = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  className={`sidebar-link${isActive ? ' active' : ''}`}
                >
                  <span className="sidebar-icon">{icon}</span>
                  {label}
                </Link>
              );
            })}
          </nav>
          <div className="sidebar-divider" />
        </div>
      ))}
    </aside>
  );
}
