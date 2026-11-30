import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, User, Lock, Mail, Building2, UserPlus } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';
import Logo from '../components/Logo';

export default function SignUp() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    companyName: '',
    username: '',
    password: '',
    confirmPassword: '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
  };

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  return (
    <AuthLayout>
      <div className="text-center mb-6">
        <div className="flex justify-center mb-5">
          <Logo variant="light" size="lg" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-1">Create Account</h2>
        <p className="text-sm text-gray-500">Get started with DEFAULT for your business</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 animate-stagger">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
            <div className="relative group">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
              <input
                type="text"
                placeholder="Your full name"
                value={form.fullName}
                onChange={update('fullName')}
                className="input-field pl-9"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <div className="relative group">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
              <input
                type="email"
                placeholder="your@email.com"
                value={form.email}
                onChange={update('email')}
                className="input-field pl-9"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Company Name</label>
            <div className="relative group">
              <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
              <input
                type="text"
                placeholder="Your company"
                value={form.companyName}
                onChange={update('companyName')}
                className="input-field pl-9"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
            <div className="relative group">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
              <input
                type="text"
                placeholder="Choose username"
                value={form.username}
                onChange={update('username')}
                className="input-field pl-9"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
          <div className="relative group">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Create a strong password"
              value={form.password}
              onChange={update('password')}
              className="input-field pl-9 pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Confirm Password</label>
          <div className="relative group">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
            <input
              type={showConfirm ? 'text' : 'password'}
              placeholder="Confirm your password"
              value={form.confirmPassword}
              onChange={update('confirmPassword')}
              className="input-field pl-9 pr-10"
            />
            <button
              type="button"
              onClick={() => setShowConfirm(!showConfirm)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
            >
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
            I agree to the{' '}
            <span className="text-teal-600 hover:text-teal-700 cursor-pointer font-medium transition-colors">Terms of Service</span>
            {' '}and{' '}
            <span className="text-teal-600 hover:text-teal-700 cursor-pointer font-medium transition-colors">Privacy Policy</span>
          </span>
        </label>

        <button
          type="submit"
          className="w-full py-2.5 btn-primary flex items-center justify-center gap-2"
        >
          <UserPlus className="w-4 h-4" />
          Create Account
        </button>
      </form>

      <p className="text-center text-sm text-gray-500 mt-5">
        Already have an account?{' '}
        <Link to="/" className="text-teal-600 hover:text-teal-700 font-medium transition-colors">
          Sign In
        </Link>
      </p>
    </AuthLayout>
  );
}
