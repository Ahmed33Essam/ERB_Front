import { Outlet } from 'react-router-dom';
import RequireAccess from './RequireAccess';
import Sidebar from './Sidebar';
import Header from './Header';
import { useSidebar } from '../context/SidebarContext';
import { useLanguage } from '../context/LanguageContext';

export default function AppLayout() {
  const { collapsed } = useSidebar();
  const { lang } = useLanguage();
  const isRTL = lang === 'ar';
  const margin = collapsed ? '72px' : '250px';

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />
      <div
        className="transition-all duration-300"
        style={isRTL ? { marginRight: margin } : { marginLeft: margin }}
      >
        <Header />
        <main className="p-6 animate-fade-in">
          <RequireAccess>
            <Outlet />
          </RequireAccess>
        </main>
      </div>
    </div>
  );
}
