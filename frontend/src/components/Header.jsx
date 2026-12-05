import { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Search, Bell, ChevronDown, X, ShoppingCart, DollarSign, AlertTriangle, Clock, LogOut } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';

// What each kind of notification looks like in the bell. The list itself comes from the API, so the
// bell shows the user's real alerts (transfers on the way, low stock, overdue collections, and so on).
const NOTIFICATION_LOOK = {
  TRANSFER_INCOMING: { icon: ShoppingCart, color: 'text-blue-600 bg-blue-50' },
  TRANSFER_DIFFERENCE: { icon: AlertTriangle, color: 'text-amber-600 bg-amber-50' },
  LOW_STOCK: { icon: AlertTriangle, color: 'text-amber-600 bg-amber-50' },
  CREDIT_LIMIT_REACHED: { icon: DollarSign, color: 'text-red-600 bg-red-50' },
  COLLECTION_OVERDUE: { icon: Clock, color: 'text-amber-600 bg-amber-50' },
  EXPENSE_PENDING: { icon: DollarSign, color: 'text-emerald-600 bg-emerald-50' },
};
const lookOf = (type) => NOTIFICATION_LOOK[type] || { icon: Bell, color: 'text-gray-500 bg-gray-100' };

// "5 minutes ago" style, from the moment the alert was created.
function ageOf(iso, t) {
  const mins = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 1) return t.justNow || 'just now';
  if (mins < 60) return `${mins} ${t.minutesAgo || 'minutes ago'}`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} ${t.hoursAgo || 'hours ago'}`;
  return `${Math.round(hours / 24)} ${t.daysAgo || 'days ago'}`;
}

const searchSuggestions = [
  { label: 'Customers', path: '/customers' },
  { label: 'Products', path: '/products' },
  { label: 'Sales Invoices', path: '/sales-invoices' },
  { label: 'Reports', path: '/reports' },
  { label: 'Expenses', path: '/expenses' },
  { label: 'Cashboxes', path: '/cashboxes' },
  { label: 'Collections', path: '/collections' },
  { label: 'Suppliers', path: '/suppliers' },
];

export default function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const { lang, setLang, t } = useLanguage();
  const { user, logout } = useAuth();
  const initials = ((user?.fullName || user?.username || '?')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('') || '?').toUpperCase();
  const roleLabel = user?.role === 'SUPER_ADMIN'
    ? t.superAdmin
    : (user?.role || '').replace(/_/g, ' ').toLowerCase().replace(/^\w/, (c) => c.toUpperCase());
  const handleLogout = () => {
    logout();
    navigate('/');
  };
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const notifRef = useRef(null);
  const searchRef = useRef(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await api.get('/notifications?limit=20');
        if (!alive) return;
        setNotifications(res.data || []);
        setUnread(Number(res.unread) || 0);
      } catch {
        // The bell stays empty rather than showing alerts that are not the user's.
      }
    })();
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    function handleClick(e) {
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotifications(false);
      if (searchRef.current && !searchRef.current.contains(e.target)) setShowSearch(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const breadcrumbMap = {
    '/dashboard': [t.dashboard],
    '/audit-log': [t.auditLog || 'Audit Log'],
    '/warehouse-transfers': [t.inventoryPurchasing, t.warehouseTransfers || 'Warehouse Transfers'],
    '/proformas': [t.sales, t.proformas || 'Proformas'],
    '/stock-openings': [t.inventoryPurchasing, t.stockOpenings || 'Opening Stock'],
    '/settings': [t.settings || 'Settings'],
    '/warehouses': [t.inventoryPurchasing, t.warehouses || 'Warehouses'],
    '/customers': [t.relations, t.customers],
    '/customers/new': [t.relations, t.customers, t.newCustomer],
    '/suppliers': [t.relations, t.suppliers],
    '/products': [t.inventoryPurchasing, t.productsInventory],
    '/purchasing': [t.inventoryPurchasing, t.purchasingContainers],
    '/worker-transfers': [t.inventoryPurchasing, t.workerTransfers],
    '/product-exchange': [t.inventoryPurchasing, t.productExchange],
    '/sales-invoices': [t.sales, t.salesInvoices],
    '/returns': [t.sales, t.returns],
    '/collections': [t.finance, t.collectionsPayments],
    '/cashboxes': [t.finance, t.cashboxes],
    '/expenses': [t.finance, t.expenses],
    '/reports': [t.reports],
    // Not a page of its own: it lets a statement page keep the Reports trail.
    '/statements': [t.reports],
    '/default-ai': [t.defaultAI],
    '/whatsapp-agent': [t.whatsappAgent],
    '/users-permissions': [t.usersPermissions],
  };

  // A detail page keeps the breadcrumb of the list it was opened from.
  const parentPath = Object.keys(breadcrumbMap).find((p) => p !== '/dashboard' && location.pathname.startsWith(`${p}/`));
  const crumbs = breadcrumbMap[location.pathname] || (parentPath ? breadcrumbMap[parentPath] : [t.dashboard]);

  const filteredSuggestions = searchQuery.trim()
    ? searchSuggestions.filter(s => s.label.toLowerCase().includes(searchQuery.toLowerCase()))
    : searchSuggestions;

  // Opening one alert marks it read; the dot counts what is still unread.
  const openNotification = async (n) => {
    if (n.read) return;
    setNotifications((prev) => prev.map((x) => (x.id === n.id ? { ...x, read: true } : x)));
    setUnread((prev) => Math.max(0, prev - 1));
    try { await api.post(`/notifications/${n.id}/read`); } catch { /* the next load corrects it */ }
  };

  const handleMarkAllRead = async () => {
    setNotifications((prev) => prev.map((x) => ({ ...x, read: true })));
    setUnread(0);
    try { await api.post('/notifications/read-all'); } catch { /* the next load corrects it */ }
  };

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 sticky top-0 z-20 animate-fade-in">
      <div className="flex items-center gap-2 text-sm">
        {crumbs.map((crumb, i) => (
          <span key={i} className="flex items-center gap-2">
            {i > 0 && <span className="text-gray-300">/</span>}
            <span className={i === crumbs.length - 1 ? 'text-gray-900 font-medium' : 'text-gray-400'}>
              {crumb}
            </span>
          </span>
        ))}
      </div>

      <div className="flex items-center gap-3">
        <button className="hidden md:flex items-center gap-2 px-3 py-1.5 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
          <span className="text-gray-600">{t.company}:</span>
          <span className="font-medium text-gray-900">DEFAULT Co.</span>
          <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
        </button>

        {/* Search */}
        <div className="relative" ref={searchRef}>
          <div
            onClick={() => setShowSearch(true)}
            className="hidden lg:flex items-center gap-2 px-3 py-1.5 border border-gray-200 rounded-lg text-gray-400 hover:border-gray-300 transition-colors cursor-pointer w-48"
          >
            <Search className="w-4 h-4" />
            <span className="text-sm">{t.search}</span>
          </div>

          {showSearch && (
            <div className="absolute top-full right-0 mt-2 w-80 bg-white rounded-xl border border-gray-200 shadow-xl z-50 overflow-hidden">
              <div className="flex items-center gap-2 px-4 py-3 border-b border-gray-100">
                <Search className="w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.searchPlaceholder}
                  className="flex-1 text-sm outline-none bg-transparent placeholder:text-gray-400"
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery('')} className="p-0.5 text-gray-400 hover:text-gray-600">
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <div className="max-h-64 overflow-y-auto py-1">
                {filteredSuggestions.length > 0 ? (
                  filteredSuggestions.map((item) => (
                    <button
                      key={item.path}
                      onClick={() => { navigate(item.path); setShowSearch(false); setSearchQuery(''); }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors text-left"
                    >
                      <Search className="w-3.5 h-3.5 text-gray-400" />
                      {item.label}
                    </button>
                  ))
                ) : (
                  <div className="px-4 py-6 text-center text-sm text-gray-400">{t.noSearchResults}</div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center rounded-lg border border-gray-200 overflow-hidden">
          <button
            onClick={() => setLang('ar')}
            className={`px-2.5 py-1.5 text-xs font-medium transition-all duration-200 ${
              lang === 'ar' ? 'bg-navy-900 text-white' : 'text-gray-500 hover:bg-gray-50'
            }`}
          >
            عربي
          </button>
          <button
            onClick={() => setLang('en')}
            className={`px-2.5 py-1.5 text-xs font-medium transition-all duration-200 ${
              lang === 'en' ? 'bg-navy-900 text-white' : 'text-gray-500 hover:bg-gray-50'
            }`}
          >
            EN
          </button>
        </div>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-lg transition-all duration-200"
          >
            <Bell className="w-5 h-5" />
            {unread > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white" />
            )}
          </button>

          {showNotifications && (
            <div className="absolute top-full right-0 mt-2 w-80 bg-white rounded-xl border border-gray-200 shadow-xl z-50 overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                <h4 className="text-sm font-semibold text-gray-900">{t.notifications}</h4>
                {notifications.length > 0 && (
                  <button onClick={handleMarkAllRead} className="text-xs text-teal-600 font-medium hover:text-teal-700">
                    {t.markAllRead}
                  </button>
                )}
              </div>
              <div className="max-h-72 overflow-y-auto">
                {notifications.length > 0 ? (
                  notifications.map((n) => {
                    const look = lookOf(n.type);
                    const Icon = look.icon;
                    return (
                      <button
                        key={n.id}
                        onClick={() => openNotification(n)}
                        className={`w-full text-left flex items-start gap-3 px-4 py-3 hover:bg-gray-50 transition-colors border-b border-gray-50 last:border-0 ${n.read ? 'opacity-60' : ''}`}
                      >
                        <div className={`w-8 h-8 rounded-lg ${look.color} flex items-center justify-center shrink-0 mt-0.5`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900">{n.title}</p>
                          {n.entityType ? <p className="text-xs text-gray-500 truncate">{n.entityType}</p> : null}
                          <div className="flex items-center gap-1 mt-1 text-xs text-gray-400">
                            <Clock className="w-3 h-3" />
                            <span>{ageOf(n.createdAt, t)}</span>
                          </div>
                        </div>
                      </button>
                    );
                  })
                ) : (
                  <div className="px-4 py-8 text-center text-sm text-gray-400">{t.noNotifications}</div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2.5 pl-3 border-l border-gray-200">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-teal-500 to-cyan-500 flex items-center justify-center text-white text-xs font-bold">
            {initials}
          </div>
          <div className="hidden md:block">
            <div className="text-sm font-medium text-gray-900 leading-tight">{user?.fullName || user?.username || ''}</div>
            <div className="text-[11px] text-gray-400">{roleLabel}</div>
          </div>
          <button
            onClick={handleLogout}
            title={t.logout}
            aria-label={t.logout}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
