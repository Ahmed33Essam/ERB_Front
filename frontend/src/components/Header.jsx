import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Search, Bell, ChevronDown, Globe } from 'lucide-react';

const breadcrumbMap = {
  '/dashboard': ['Dashboard'],
  '/customers': ['Relations', 'Customers'],
  '/customers/new': ['Relations', 'Customers', 'New Customer'],
  '/suppliers': ['Relations', 'Suppliers'],
  '/products': ['Inventory & Purchasing', 'Products & Inventory'],
  '/purchasing': ['Inventory & Purchasing', 'Purchasing & Containers'],
  '/worker-transfers': ['Inventory & Purchasing', 'Worker Transfers'],
  '/product-exchange': ['Inventory & Purchasing', 'Product Exchange'],
  '/sales-invoices': ['Sales', 'Sales Invoices'],
  '/returns': ['Sales', 'Returns'],
  '/collections': ['Finance', 'Collections & Payments'],
  '/cashboxes': ['Finance', 'Cashboxes'],
  '/expenses': ['Finance', 'Expenses'],
  '/reports': ['Reports'],
  '/default-ai': ['DEFAULT AI'],
  '/whatsapp-agent': ['WhatsApp Agent'],
  '/users-permissions': ['Users & Permissions'],
};

export default function Header() {
  const location = useLocation();
  const [lang, setLang] = useState('EN');
  const crumbs = breadcrumbMap[location.pathname] || ['Dashboard'];

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 sticky top-0 z-20 animate-fade-in">
      {/* Left: Breadcrumbs */}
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

      {/* Right: Controls */}
      <div className="flex items-center gap-3">
        {/* Company selector */}
        <button className="hidden md:flex items-center gap-2 px-3 py-1.5 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
          <span className="text-gray-600">Company:</span>
          <span className="font-medium text-gray-900">DEFAULT Co.</span>
          <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
        </button>

        {/* Search */}
        <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 border border-gray-200 rounded-lg text-gray-400 hover:border-gray-300 transition-colors cursor-pointer w-48">
          <Search className="w-4 h-4" />
          <span className="text-sm">Search...</span>
        </div>

        {/* Language toggle */}
        <div className="flex items-center rounded-lg border border-gray-200 overflow-hidden">
          <button
            onClick={() => setLang('AR')}
            className={`px-2.5 py-1.5 text-xs font-medium transition-all duration-200 ${
              lang === 'AR' ? 'bg-navy-900 text-white' : 'text-gray-500 hover:bg-gray-50'
            }`}
          >
            عربي
          </button>
          <button
            onClick={() => setLang('EN')}
            className={`px-2.5 py-1.5 text-xs font-medium transition-all duration-200 ${
              lang === 'EN' ? 'bg-navy-900 text-white' : 'text-gray-500 hover:bg-gray-50'
            }`}
          >
            EN
          </button>
        </div>

        {/* Notifications */}
        <button className="relative p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-lg transition-all duration-200">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white" />
        </button>

        {/* User */}
        <div className="flex items-center gap-2.5 pl-3 border-l border-gray-200 cursor-pointer group">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-teal-500 to-cyan-500 flex items-center justify-center text-white text-xs font-bold group-hover:shadow-md group-hover:shadow-teal-500/20 transition-shadow">
            U
          </div>
          <div className="hidden md:block">
            <div className="text-sm font-medium text-gray-900 leading-tight">[User name]</div>
            <div className="text-[11px] text-gray-400">Super Admin</div>
          </div>
        </div>
      </div>
    </header>
  );
}
