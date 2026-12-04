import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, User, Lock, LogIn } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';
import Logo from '../components/Logo';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { errorText } from '../lib/api';

export default function SignIn() {
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { t, lang } = useLanguage();
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(form.username.trim(), form.password, rememberMe);
      navigate(location.state?.from || '/dashboard', { replace: true });
    } catch (err) {
      setError(errorText(err, lang));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <div className="text-center mb-8">
        <div className="flex justify-center mb-6">
          <Logo variant="light" size="lg" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-1">{t.welcomeBack}</h2>
        <p className="text-sm text-gray-500">{t.signInToAccount}</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 animate-stagger">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.username}</label>
          <div className="relative group">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
            <input
              type="text"
              placeholder={t.enterUsername}
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              className="input-field pl-10"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.password}</label>
          <div className="relative group">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder={t.enterPassword}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="input-field pl-10 pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
            >
              {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 cursor-pointer">
            <div
              onClick={() => setRememberMe(!rememberMe)}
              className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-all duration-200 cursor-pointer ${
                rememberMe ? 'bg-teal-500 border-teal-500 scale-110' : 'border-gray-300 hover:border-teal-400'
              }`}
            >
              {rememberMe && (
                <svg className="w-3 h-3 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                  <path d="M5 13l4 4L19 7" />
                </svg>
              )}
            </div>
            <span className="text-sm text-gray-600">{t.rememberMe}</span>
          </label>
          <Link to="/forgot-password" className="text-sm text-teal-600 hover:text-teal-700 font-medium transition-colors">
            {t.forgotPassword}
          </Link>
        </div>

        {error && (
          <div className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">{error}</div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-2.5 btn-primary flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <LogIn className="w-4 h-4" />
          {submitting ? t.signingIn : t.signIn}
        </button>
      </form>

      <p className="text-center text-sm text-gray-500 mt-6">
        {t.noAccount}{' '}
        <Link to="/signup" className="text-teal-600 hover:text-teal-700 font-medium transition-colors">
          {t.signUp}
        </Link>
      </p>
    </AuthLayout>
  );
}
