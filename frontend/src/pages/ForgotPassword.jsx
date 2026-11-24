import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, Send, CheckCircle } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';
import Logo from '../components/Logo';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <AuthLayout>
      <div className="text-center mb-8">
        <div className="flex justify-center mb-6">
          <Logo variant="light" size="lg" />
        </div>

        {!submitted ? (
          <>
            <div className="w-14 h-14 bg-teal-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Mail className="w-7 h-7 text-teal-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-1">Forgot Password?</h2>
            <p className="text-sm text-gray-500 max-w-xs mx-auto">
              No worries! Enter the email address associated with your account and we'll send you a reset link.
            </p>
          </>
        ) : (
          <>
            <div className="w-14 h-14 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-7 h-7 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-1">Check Your Email</h2>
            <p className="text-sm text-gray-500 max-w-xs mx-auto">
              We've sent a password reset link to{' '}
              <span className="font-medium text-gray-700">{email}</span>.
              Please check your inbox.
            </p>
          </>
        )}
      </div>

      {!submitted ? (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-gray-400" />
              <input
                type="email"
                placeholder="Enter your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 transition-colors bg-white placeholder:text-gray-400"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 bg-gradient-to-r from-teal-600 to-cyan-500 text-white font-semibold rounded-lg hover:from-teal-700 hover:to-cyan-600 transition-all shadow-md shadow-teal-500/20 flex items-center justify-center gap-2"
          >
            <Send className="w-4 h-4" />
            Send Reset Link
          </button>
        </form>
      ) : (
        <div className="space-y-4">
          <div className="bg-teal-50 border border-teal-200 rounded-lg p-4 text-sm text-teal-700">
            Didn't receive the email? Check your spam folder or{' '}
            <button
              onClick={() => setSubmitted(false)}
              className="font-medium underline hover:text-teal-800"
            >
              try another email address
            </button>.
          </div>

          <button
            onClick={() => setSubmitted(false)}
            className="w-full py-2.5 bg-gradient-to-r from-teal-600 to-cyan-500 text-white font-semibold rounded-lg hover:from-teal-700 hover:to-cyan-600 transition-all shadow-md shadow-teal-500/20 flex items-center justify-center gap-2"
          >
            <Send className="w-4 h-4" />
            Resend Email
          </button>
        </div>
      )}

      <div className="text-center mt-6">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Sign In
        </Link>
      </div>
    </AuthLayout>
  );
}
