import { Package, Users, Truck, DollarSign } from 'lucide-react';
import Logo from './Logo';

const features = [
  { icon: Package, label: 'Inventory\nControl' },
  { icon: Users, label: 'Sales &\nCustomers' },
  { icon: Truck, label: 'Deliveries\n& Logistics' },
  { icon: DollarSign, label: 'Finance\n& Reports' },
];

export default function AuthLayout({ children }) {
  return (
    <div className="flex min-h-screen">
      {/* Left Panel */}
      <div className="hidden lg:flex lg:w-[480px] xl:w-[520px] flex-col justify-between bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700 p-10 relative overflow-hidden">
        {/* Animated decorative circles */}
        <div className="absolute -top-20 -left-20 w-64 h-64 rounded-full bg-teal-500/5 animate-float" />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-cyan-500/5 animate-float" style={{ animationDelay: '2s' }} />
        <div className="absolute top-1/2 -left-10 w-40 h-40 rounded-full bg-purple-500/5 animate-float" style={{ animationDelay: '4s' }} />
        <div className="absolute top-20 right-10 w-24 h-24 rounded-full bg-teal-500/3 animate-float" style={{ animationDelay: '3s' }} />

        <div className="relative z-10 animate-fade-in">
          <Logo variant="dark" size="lg" />
        </div>

        <div className="relative z-10 flex-1 flex flex-col justify-center">
          <h2 className="text-3xl xl:text-4xl font-bold text-white leading-tight mb-4 opacity-0 animate-slide-up" style={{ animationDelay: '0.2s' }}>
            Manage Your Trade,<br />
            Inventory and Finance<br />
            in One System
          </h2>
          <p className="text-gray-400 text-sm max-w-sm opacity-0 animate-slide-up" style={{ animationDelay: '0.4s' }}>
            Streamline your business operations with our comprehensive commercial and inventory management platform.
          </p>
        </div>

        <div className="relative z-10">
          <div className="flex gap-3 animate-stagger">
            {features.map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="flex flex-col items-center gap-2 bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-3 flex-1 hover:bg-white/10 hover:border-white/20 hover:-translate-y-1 transition-all duration-300 cursor-default"
              >
                <div className="w-10 h-10 rounded-lg bg-teal-500/20 flex items-center justify-center">
                  <Icon className="w-5 h-5 text-teal-400" />
                </div>
                <span className="text-[11px] text-gray-300 text-center whitespace-pre-line leading-tight">
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex flex-col bg-white">
        {/* Top bar */}
        <div className="flex justify-end items-center p-4 lg:p-6 animate-fade-in">
          <div className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 transition-colors cursor-pointer">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <path d="M2 12h20M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10A15.3 15.3 0 0112 2z" />
            </svg>
            English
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
