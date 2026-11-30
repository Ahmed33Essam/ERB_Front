import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Users, Building2, Package, Ship, ArrowLeftRight, Repeat,
  FileText, RotateCcw, Wallet, Landmark, Receipt, BarChart3, Sparkles,
  MessageCircle, Shield, ChevronLeft, ChevronRight
} from 'lucide-react';
import Logo from './Logo';

const navSections = [
  {
    label: null,
    items: [
      { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
    ]
  },
  {
    label: 'Relations',
    items: [
      { icon: Users, label: 'Customers', path: '/customers' },
      { icon: Building2, label: 'Suppliers', path: '/suppliers' },
    ]
  },
  {
    label: 'Inventory & Purchasing',
    items: [
      { icon: Package, label: 'Products & Inventory', path: '/products' },
      { icon: Ship, label: 'Purchasing & Containers', path: '/purchasing' },
      { icon: ArrowLeftRight, label: 'Worker Transfers', path: '/worker-transfers' },
      { icon: Repeat, label: 'Product Exchange', path: '/product-exchange' },
    ]
  },
  {
    label: 'Sales',
    items: [
      { icon: FileText, label: 'Sales Invoices', path: '/sales-invoices' },
      { icon: RotateCcw, label: 'Returns', path: '/returns' },
    ]
  },
  {
    label: 'Finance',
    items: [
      { icon: Wallet, label: 'Collections & Payments', path: '/collections' },
      { icon: Landmark, label: 'Cashboxes', path: '/cashboxes' },
      { icon: Receipt, label: 'Expenses', path: '/expenses' },
    ]
  },
  {
    label: 'Reports',
    items: [
      { icon: BarChart3, label: 'Reports', path: '/reports' },
    ]
  },
  {
    label: 'Intelligence & Messaging',
    items: [
      { icon: Sparkles, label: 'DEFAULT AI', path: '/default-ai' },
      { icon: MessageCircle, label: 'WhatsApp Agent', path: '/whatsapp-agent' },
    ]
  },
];

const bottomItems = [
  { icon: Shield, label: 'Users & Permissions', path: '/users-permissions' },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  return (
    <aside
      className={`fixed top-0 left-0 h-screen bg-navy-900 flex flex-col z-30 transition-all duration-300 ease-in-out ${
        collapsed ? 'w-[72px]' : 'w-[250px]'
      }`}
    >
      {/* Logo */}
      <div className={`flex items-center h-16 border-b border-white/5 ${collapsed ? 'justify-center px-2' : 'px-5'}`}>
        {collapsed ? (
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-teal-500 to-cyan-500 flex items-center justify-center">
            <span className="text-white font-extrabold text-sm">D</span>
          </div>
        ) : (
          <Logo variant="dark" size="sm" />
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-3 px-2.5 space-y-1">
        {navSections.map((section, si) => (
          <div key={si} className={si > 0 ? 'mt-4' : ''}>
            {section.label && !collapsed && (
              <div className="px-3 mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-gray-500">
                {section.label}
              </div>
            )}
            {section.label && collapsed && <div className="border-t border-white/5 mx-2 my-2" />}
            {section.items.map(({ icon: Icon, label, path }) => {
              const isActive = location.pathname === path || location.pathname.startsWith(path + '/');
              return (
                <NavLink
                  key={path}
                  to={path}
                  title={collapsed ? label : undefined}
                  className={`sidebar-item group ${
                    isActive
                      ? 'bg-gradient-to-r from-teal-500/15 to-cyan-500/10 text-teal-400'
                      : 'text-gray-400 hover:text-white hover:bg-white/5'
                  } ${collapsed ? 'justify-center px-0' : ''}`}
                >
                  <Icon className={`w-[18px] h-[18px] shrink-0 transition-transform duration-200 group-hover:scale-110 ${isActive ? 'text-teal-400' : ''}`} />
                  {!collapsed && (
                    <span className="truncate">{label}</span>
                  )}
                  {isActive && !collapsed && (
                    <div className="ml-auto w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse-glow" />
                  )}
                </NavLink>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Bottom */}
      <div className="border-t border-white/5 py-2 px-2.5">
        {bottomItems.map(({ icon: Icon, label, path }) => {
          const isActive = location.pathname === path;
          return (
            <NavLink
              key={path}
              to={path}
              title={collapsed ? label : undefined}
              className={`sidebar-item group ${
                isActive
                  ? 'bg-gradient-to-r from-teal-500/15 to-cyan-500/10 text-teal-400'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              } ${collapsed ? 'justify-center px-0' : ''}`}
            >
              <Icon className="w-[18px] h-[18px] shrink-0 group-hover:scale-110 transition-transform" />
              {!collapsed && <span className="truncate">{label}</span>}
            </NavLink>
          );
        })}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="sidebar-item text-gray-500 hover:text-white hover:bg-white/5 w-full justify-center mt-1"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>
    </aside>
  );
}
