import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

// Shown when a signed-in user opens a page their role does not cover, whether they typed the address or
// followed an old link. The screen behind it never mounts, so it never calls an API it would be refused on.
export default function NotAllowed() {
  const { user } = useAuth();
  const { lang } = useLanguage();
  const ar = lang === 'ar';
  const role = (user && user.role) || '';

  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="max-w-md w-full bg-white border border-gray-200 rounded-2xl p-8 text-center">
        <div className="w-12 h-12 rounded-xl bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-4">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h1 className="text-lg font-semibold text-gray-900">
          {ar ? 'لا تملك صلاحية فتح هذه الصفحة' : 'You do not have access to this page'}
        </h1>
        <p className="mt-2 text-sm text-gray-600">
          {ar
            ? `دورك (${role}) لا يسمح بفتح هذه الصفحة. راجع مدير النظام إذا كنت تحتاجها.`
            : `Your role (${role}) does not cover this page. Ask your administrator if you need it.`}
        </p>
        <Link
          to="/dashboard"
          className="inline-flex items-center justify-center mt-6 px-4 py-2 rounded-lg bg-teal-600 text-white text-sm font-medium hover:bg-teal-700"
        >
          {ar ? 'العودة إلى لوحة التحكم' : 'Back to the dashboard'}
        </Link>
      </div>
    </div>
  );
}
