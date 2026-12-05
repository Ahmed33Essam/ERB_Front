import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Users, Building2, Package, Ship, ArrowLeftRight, Repeat,
  FileText, FileSignature, RotateCcw, Wallet, Landmark, Receipt, BarChart3, Sparkles,
  MessageCircle, Shield, ScrollText, Warehouse, Boxes, Settings as SettingsIcon, ChevronLeft, ChevronRight
} from 'lucide-react';
import Logo from './Logo';
import { useSidebar } from '../context/SidebarContext';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { canSeePage } from '../lib/access';

export default function Sidebar() {
  const { collapsed, toggle } = useSidebar();
  const { t, lang } = useLanguage();
  const location = useLocation();
  const { user } = useAuth();
  const isRTL = lang === 'ar';

  const navSections = [
    { label: null, items: [
      { icon: LayoutDashboard, label: t.dashboard, path: '/dashboard' },
    ]},
    { label: t.relations, items: [
      { icon: Users, label: t.customers, path: '/customers' },
      { icon: Building2, label: t.suppliers, path: '/suppliers' },
    ]},
    { label: t.inventoryPurchasing, items: [
      { icon: Package, label: t.productsInventory, path: '/products' },
      { icon: Ship, label: t.purchasingContainers, path: '/purchasing' },
      { icon: ArrowLeftRight, label: t.workerTransfers, path: '/worker-transfers' },
      { icon: Warehouse, label: t.warehouseTransfers || 'Warehouse Transfers', path: '/warehouse-transfers' },
      { icon: Boxes, label: t.stockOpenings || 'Opening Stock', path: '/stock-openings' },
      { icon: Warehouse, label: t.warehouses || 'Warehouses', path: '/warehouses' },
      { icon: Repeat, label: t.productExchange, path: '/product-exchange' },
    ]},
    { label: t.sales, items: [
      { icon: FileText, label: t.salesInvoices, path: '/sales-invoices' },
      { icon: FileSignature, label: t.proformas || 'Proformas', path: '/proformas' },
      { icon: RotateCcw, label: t.returns, path: '/returns' },
    ]},
    { label: t.finance, items: [
      { icon: Wallet, label: t.collectionsPayments, path: '/collections' },
      { icon: Landmark, label: t.cashboxes, path: '/cashboxes' },
      { icon: Receipt, label: t.expenses, path: '/expenses' },
    ]},
    { label: t.reports, items: [
      { icon: BarChart3, label: t.reports, path: '/reports' },
    ]},
    { label: t.intelligenceMessaging, items: [
      { icon: Sparkles, label: t.defaultAI, path: '/default-ai' },
      { icon: MessageCircle, label: t.whatsappAgent, path: '/whatsapp-agent' },
    ]},
  ];

  // Every entry is filtered through the same rules the route guard uses, so the sidebar and the addresses agree.
  // A section whose entries are all hidden is dropped rather than left as an empty heading.
  const sections = navSections
    .map((section) => ({ ...section, items: section.items.filter((item) => canSeePage(user, item.path)) }))
    .filter((section) => section.items.length > 0);

  const bottomItems = [
    { icon: SettingsIcon, label: t.settings || 'Settings', path: '/settings' },
    { icon: Shield, label: t.usersPermissions, path: '/users-permissions' },
    { icon: ScrollText, label: t.auditLog || 'Audit Log', path: '/audit-log' },
  ].filter((item) => canSeePage(user, item.path));

  return (
    <aside
      className={`fixed top-0 h-screen bg-navy-900 flex flex-col z-30 transition-all duration-300 ease-in-out ${
        collapsed ? 'w-[72px]' : 'w-[250px]'
      }`}
      style={isRTL ? { right: 0 } : { left: 0 }}
    >
      <div className={`flex items-center h-16 border-b border-white/5 ${collapsed ? 'justify-center px-2' : 'px-5'}`}>
        {collapsed ? (
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-teal-500 to-cyan-500 flex items-center justify-center">
            <span className="text-white font-extrabold text-sm">D</span>
          </div>
        ) : (
          <Logo variant="dark" size="sm" />
        )}
      </div>

      <nav className="flex-1 overflow-y-auto py-3 px-2.5 space-y-1">
        {sections.map((section, si) => (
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
                  {!collapsed && <span className="truncate">{label}</span>}
                  {isActive && !collapsed && (
                    <div className={`${isRTL ? 'mr-auto' : 'ml-auto'} w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse-glow`} />
                  )}
                </NavLink>
              );
            })}
          </div>
        ))}
      </nav>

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
          onClick={toggle}
          className="sidebar-item text-gray-500 hover:text-white hover:bg-white/5 w-full justify-center mt-1"
        >
          {(collapsed ? !isRTL : isRTL) ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>
    </aside>
  );
}
