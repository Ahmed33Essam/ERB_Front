import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, User, Lock, Mail, Building2, UserPlus } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';
import Logo from '../components/Logo';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { errorText } from '../lib/api';

export default function SignUp() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [form, setForm] = useState({
    fullName: '', email: '', companyName: '', username: '', password: '', confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const { t, lang } = useLanguage();
  const { signup } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      setError(t.passwordsDontMatch);
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await signup({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        companyName: form.companyName.trim(),
        username: form.username.trim(),
        password: form.password,
        confirmPassword: form.confirmPassword,
      });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(errorText(err, lang));
    } finally {
      setSubmitting(false);
    }
  };

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  return (
    <AuthLayout>
      <div className="text-center mb-6">
        <div className="flex justify-center mb-5">
          <Logo variant="light" size="lg" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-1">{t.createAccount}</h2>
        <p className="text-sm text-gray-500">{t.getStarted}</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 animate-stagger">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t.fullName}</label>
            <div className="relative group">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
              <input type="text" placeholder={t.fullName} value={form.fullName} onChange={update('fullName')} className="input-field pl-9" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t.email}</label>
            <div className="relative group">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
              <input type="email" placeholder="your@email.com" value={form.email} onChange={update('email')} className="input-field pl-9" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t.companyName}</label>
            <div className="relative group">
              <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
              <input type="text" placeholder={t.companyName} value={form.companyName} onChange={update('companyName')} className="input-field pl-9" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t.username}</label>
            <div className="relative group">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
              <input type="text" placeholder={t.username} value={form.username} onChange={update('username')} className="input-field pl-9" />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">{t.password}</label>
          <div className="relative group">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
            <input type={showPassword ? 'text' : 'password'} placeholder={t.password} value={form.password} onChange={update('password')} className="input-field pl-9 pr-10" />
            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">{t.confirmPassword}</label>
          <div className="relative group">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
            <input type={showConfirm ? 'text' : 'password'} placeholder={t.confirmPassword} value={form.confirmPassword} onChange={update('confirmPassword')} className="input-field pl-9 pr-10" />
            <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
              {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <label className="flex items-start gap-2 cursor-pointer">
          <div
            onClick={() => setAgreed(!agreed)}
            className={`w-4 h-4 mt-0.5 rounded border-2 flex items-center justify-center shrink-0 transition-all duration-200 cursor-pointer ${
              agreed ? 'bg-teal-500 border-teal-500 scale-110' : 'border-gray-300 hover:border-teal-400'
            }`}
          >
            {agreed && (
              <svg className="w-3 h-3 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                <path d="M5 13l4 4L19 7" />
              </svg>
            )}
          </div>
          <span className="text-sm text-gray-500">
            {t.agreeToTerms}{' '}
            <span className="text-teal-600 hover:text-teal-700 cursor-pointer font-medium transition-colors">{t.termsOfService}</span>
            {' '}{t.and}{' '}
            <span className="text-teal-600 hover:text-teal-700 cursor-pointer font-medium transition-colors">{t.privacyPolicy}</span>
          </span>
        </label>

        {error && (
          <div className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">{error}</div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-2.5 btn-primary flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <UserPlus className="w-4 h-4" />
          {submitting ? t.creatingAccount : t.createAccount}
        </button>
      </form>

      <p className="text-center text-sm text-gray-500 mt-5">
        {t.haveAccount}{' '}
        <Link to="/" className="text-teal-600 hover:text-teal-700 font-medium transition-colors">
          {t.signIn}
        </Link>
      </p>
    </AuthLayout>
  );
}
