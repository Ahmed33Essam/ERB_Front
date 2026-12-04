import { useState, useRef, useEffect } from 'react';
import { Package, ShoppingCart, Tag, Coins, ChevronDown, Globe } from 'lucide-react';
import Logo from './Logo';
import { useLanguage } from '../context/LanguageContext';

const features = [
  { icon: Package, label: { en: 'Inventory\nControl', ar: 'إدارة\nالمخزون' } },
  { icon: ShoppingCart, label: { en: 'Purchases\n& Containers', ar: 'المشتريات\nوالحاويات' } },
  { icon: Tag, label: { en: 'Sales &\nCustomers', ar: 'المبيعات\nوالعملاء' } },
  { icon: Coins, label: { en: 'Cashboxes\n& Expenses', ar: 'الصناديق\nوالمصروفات' } },
];

export default function AuthLayout({ children }) {
  const { lang, setLang, t } = useLanguage();
  const [showLangDropdown, setShowLangDropdown] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClick(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setShowLangDropdown(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  return (
    <div className="flex min-h-screen">
      {/* Left Panel */}
      <div className="hidden lg:flex lg:w-[480px] xl:w-[520px] flex-col justify-between bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700 p-10 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[2px] h-full bg-gradient-to-b from-teal-400 via-cyan-400 to-transparent opacity-60" />
        <div className="absolute -top-20 -left-20 w-64 h-64 rounded-full bg-teal-500/5 animate-float" />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-cyan-500/5 animate-float" style={{ animationDelay: '2s' }} />

        <div className="relative z-10 animate-fade-in">
          <Logo variant="dark" size="lg" />
          <p className="text-gray-400 text-sm mt-1">Trade & Inventory Management System</p>
        </div>

        <div className="relative z-10 flex-1 flex flex-col justify-center">
          <div className="w-10 h-0.5 bg-teal-500 mb-6" />
          <h2 className="text-3xl xl:text-4xl font-bold text-white leading-tight mb-4 opacity-0 animate-slide-up" style={{ animationDelay: '0.2s' }}>
            Manage Your Trade,<br />
            Inventory and Finance<br />
            in One System
          </h2>
        </div>

        <div className="relative z-10">
          <div className="flex gap-3 animate-stagger">
            {features.map(({ icon: Icon, label }) => (
              <div
                key={label.en}
                className="flex flex-col items-center gap-2 bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-3 flex-1 hover:bg-white/10 hover:border-white/20 hover:-translate-y-1 transition-all duration-300 cursor-default"
              >
                <div className="w-10 h-10 rounded-lg bg-teal-500/20 flex items-center justify-center">
                  <Icon className="w-5 h-5 text-teal-400" />
                </div>
                <span className="text-[11px] text-gray-300 text-center whitespace-pre-line leading-tight">
                  {label[lang] || label.en}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex flex-col bg-white">
        {/* Language Dropdown */}
        <div className="flex justify-end items-center p-4 lg:p-6 animate-fade-in">
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setShowLangDropdown(!showLangDropdown)}
              className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Globe className="w-4 h-4" />
              <span>{lang === 'en' ? 'English' : 'العربية'}</span>
              <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
            </button>
            {showLangDropdown && (
              <div className="absolute top-full right-0 mt-1 w-36 bg-white rounded-lg border border-gray-200 shadow-lg z-50 overflow-hidden">
                <button
                  onClick={() => { setLang('en'); setShowLangDropdown(false); }}
                  className={`w-full px-4 py-2.5 text-sm text-left hover:bg-gray-50 transition-colors ${lang === 'en' ? 'text-teal-600 font-medium bg-teal-50/50' : 'text-gray-700'}`}
                >
                  English
                </button>
                <button
                  onClick={() => { setLang('ar'); setShowLangDropdown(false); }}
                  className={`w-full px-4 py-2.5 text-sm text-left hover:bg-gray-50 transition-colors ${lang === 'ar' ? 'text-teal-600 font-medium bg-teal-50/50' : 'text-gray-700'}`}
                >
                  العربية
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Form area */}
        <div className="flex-1 flex items-center justify-center px-6 pb-10">
          <div className="w-full max-w-[400px] opacity-0 animate-scale-in" style={{ animationDelay: '0.15s' }}>
            {children}
          </div>
        </div>

        {/* Footer */}
        <div className="text-center py-6 text-xs text-gray-400 animate-fade-in" style={{ animationDelay: '0.6s' }}>
          &copy; {new Date().getFullYear()} DEFAULT. All rights reserved.
        </div>
      </div>
    </div>
  );
}
