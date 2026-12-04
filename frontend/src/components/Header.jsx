import { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Search, Bell, ChevronDown, X, ShoppingCart, DollarSign, AlertTriangle, Clock } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const notificationItems = [
  { id: 1, icon: ShoppingCart, color: 'text-blue-600 bg-blue-50', titleKey: 'newOrderFrom', detail: 'Ahmed Trading Co.', time: '5', timeKey: 'minutesAgo' },
  { id: 2, icon: DollarSign, color: 'text-emerald-600 bg-emerald-50', titleKey: 'paymentReceived', detail: 'USD 4,250.00', time: '15', timeKey: 'minutesAgo' },
  { id: 3, icon: AlertTriangle, color: 'text-amber-600 bg-amber-50', titleKey: 'lowStockAlert', detail: 'Product 5 — 3 units left', time: '1', timeKey: 'hoursAgo' },
  { id: 4, icon: ShoppingCart, color: 'text-blue-600 bg-blue-50', titleKey: 'newOrderFrom', detail: 'Casa Nova Comercial', time: '2', timeKey: 'hoursAgo' },
];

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
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState(notificationItems);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const notifRef = useRef(null);
  const searchRef = useRef(null);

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
    '/default-ai': [t.defaultAI],
    '/whatsapp-agent': [t.whatsappAgent],
    '/users-permissions': [t.usersPermissions],
  };

  const crumbs = breadcrumbMap[location.pathname] || [t.dashboard];

  const filteredSuggestions = searchQuery.trim()
    ? searchSuggestions.filter(s => s.label.toLowerCase().includes(searchQuery.toLowerCase()))
    : searchSuggestions;

  const handleMarkAllRead = () => setNotifications([]);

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
            {notifications.length > 0 && (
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
                  notifications.map((n) => (
                    <div key={n.id} className="flex items-start gap-3 px-4 py-3 hover:bg-gray-50 transition-colors border-b border-gray-50 last:border-0">
                      <div className={`w-8 h-8 rounded-lg ${n.color} flex items-center justify-center shrink-0 mt-0.5`}>
                        <n.icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900">{t[n.titleKey]}</p>
                        <p className="text-xs text-gray-500 truncate">{n.detail}</p>
                        <div className="flex items-center gap-1 mt-1 text-xs text-gray-400">
                          <Clock className="w-3 h-3" />
                          <span>{n.time} {t[n.timeKey]}</span>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="px-4 py-8 text-center text-sm text-gray-400">{t.noNotifications}</div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2.5 pl-3 border-l border-gray-200 cursor-pointer group">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-teal-500 to-cyan-500 flex items-center justify-center text-white text-xs font-bold group-hover:shadow-md group-hover:shadow-teal-500/20 transition-shadow">
            OA
          </div>
          <div className="hidden md:block">
            <div className="text-sm font-medium text-gray-900 leading-tight">Omar Ahmed</div>
            <div className="text-[11px] text-gray-400">{t.superAdmin}</div>
          </div>
        </div>
      </div>
    </header>
  );
}
