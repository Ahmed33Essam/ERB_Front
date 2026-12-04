import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, Send, CheckCircle } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';
import Logo from '../components/Logo';
import { useLanguage } from '../context/LanguageContext';
import { api, errorText } from '../lib/api';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const { t, lang } = useLanguage();

  // The API answers the same way whether or not the address exists, on purpose.
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSending(true);
    try {
      await api.post('/auth/forgot-password', { email: email.trim() }, { auth: false });
      setSubmitted(true);
    } catch (err) {
      setError(errorText(err, lang));
    } finally {
      setSending(false);
    }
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
            <h2 className="text-2xl font-bold text-gray-900 mb-1">{t.forgotPasswordTitle}</h2>
            <p className="text-sm text-gray-500 max-w-xs mx-auto">{t.forgotPasswordDesc}</p>
          </>
        ) : (
          <>
            <div className="w-14 h-14 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-7 h-7 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-1">{t.checkEmail}</h2>
            <p className="text-sm text-gray-500 max-w-xs mx-auto">
              {t.resetLinkSent}{' '}
              <span className="font-medium text-gray-700">{email}</span>.
              {' '}{t.checkInbox}
            </p>
          </>
        )}
      </div>

      {!submitted ? (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.emailAddress}</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-gray-400" />
              <input
                type="email"
                placeholder={t.emailAddress}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 transition-colors bg-white placeholder:text-gray-400"
              />
            </div>
          </div>

          {error && (
            <div className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">{error}</div>
          )}

          <button
            type="submit"
            disabled={sending}
            className="w-full py-2.5 disabled:opacity-60 disabled:cursor-not-allowed bg-gradient-to-r from-teal-600 to-cyan-500 text-white font-semibold rounded-lg hover:from-teal-700 hover:to-cyan-600 transition-all shadow-md shadow-teal-500/20 flex items-center justify-center gap-2"
          >
            <Send className="w-4 h-4" />
            {sending ? t.sending : t.sendResetLink}
          </button>
        </form>
      ) : (
        <div className="space-y-4">
          <div className="bg-teal-50 border border-teal-200 rounded-lg p-4 text-sm text-teal-700">
            {t.didntReceive}{' '}
            <button onClick={() => setSubmitted(false)} className="font-medium underline hover:text-teal-800">
              {t.tryAnotherEmail}
            </button>.
          </div>

          <button
            onClick={() => setSubmitted(false)}
            className="w-full py-2.5 bg-gradient-to-r from-teal-600 to-cyan-500 text-white font-semibold rounded-lg hover:from-teal-700 hover:to-cyan-600 transition-all shadow-md shadow-teal-500/20 flex items-center justify-center gap-2"
          >
            <Send className="w-4 h-4" />
            {t.resendEmail}
          </button>
        </div>
      )}

      <div className="text-center mt-6">
        <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 transition-colors">
          <ArrowLeft className="w-4 h-4" />
          {t.backToSignIn}
        </Link>
      </div>
    </AuthLayout>
  );
}
