import { useCallback, useEffect, useState } from 'react';
import { Send, Bot, User, Sparkles, TrendingUp, Package, Users, Lightbulb } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { api, errorText } from '../lib/api';

// Fallback prompts, used only if the API's own suggestion list cannot be loaded.
const fallbackSuggestions = [
  { icon: TrendingUp, text: 'low stock', color: 'text-emerald-600 bg-emerald-50' },
  { icon: Package, text: 'unpaid invoices', color: 'text-amber-600 bg-amber-50' },
  { icon: Users, text: 'sales today', color: 'text-red-600 bg-red-50' },
  { icon: Lightbulb, text: 'cashbox balance', color: 'text-purple-600 bg-purple-50' },
];

const suggestionIcons = [TrendingUp, Package, Users, Lightbulb];
const suggestionColors = ['text-emerald-600 bg-emerald-50', 'text-amber-600 bg-amber-50', 'text-red-600 bg-red-50', 'text-purple-600 bg-purple-50'];

// Nothing here is a mock answer: the assistant's replies come from POST /api/chat.
const greeting = {
  role: 'assistant',
  content: 'Hello! I am DEFAULT AI, your business assistant. Ask me about sales, stock, customers or cashboxes and I will answer from your own data.',
};

export default function DefaultAI() {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([greeting]);
  const [suggestions, setSuggestions] = useState(fallbackSuggestions);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const { t, lang } = useLanguage();

  useEffect(() => {
    let alive = true;
    api.get('/chat/suggestions')
      .then((res) => {
        const list = (res.data || []).map((s, i) => ({
          text: typeof s === 'string' ? s : (s.text || s.message || ''),
          icon: suggestionIcons[i % suggestionIcons.length],
          color: suggestionColors[i % suggestionColors.length],
        })).filter((s) => s.text);
        if (alive && list.length) setSuggestions(list);
      })
      .catch(() => { /* the fallback list stays */ });
    return () => { alive = false; };
  }, [lang]);

  const handleSend = useCallback(async (text) => {
    const message = String(text === undefined ? input : text).trim();
    if (!message || sending) return;
    setError('');
    setSending(true);
    setMessages((prev) => [...prev, { role: 'user', content: message }]);
    setInput('');
    try {
      const res = await api.post('/chat', { message });
      const reply = (res && (res.reply || res.answer || (res.data && res.data.reply))) || '';
      setMessages((prev) => [...prev, { role: 'assistant', content: reply || 'No answer was returned.' }]);
    } catch (err) {
      // A refused request is reported as-is; the assistant does not invent an answer.
      setError(errorText(err, lang));
    } finally {
      setSending(false);
    }
  }, [input, sending, lang]);

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] opacity-0 animate-slide-up">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-cyan-500 flex items-center justify-center shadow-lg">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{t.defaultAI}</h1>
            <p className="text-sm text-gray-500">{t.businessIntelligence}</p>
          </div>
        </div>
        <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
          <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
          {t.online}
        </span>
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2">
        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
              msg.role === 'assistant' ? 'bg-gradient-to-br from-teal-500 to-cyan-500 text-white' : 'bg-gray-100 text-gray-600'
            }`}>
              {msg.role === 'assistant' ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
            </div>
            <div className={`max-w-[75%] rounded-xl px-4 py-3 text-sm leading-relaxed ${
              msg.role === 'assistant' ? 'bg-white border border-gray-200 text-gray-700' : 'bg-teal-600 text-white'
            }`}>
              {msg.content.split('\n').map((line, j) => (
                <p key={j} className={j > 0 ? 'mt-1' : ''}>{line}</p>
              ))}
            </div>
          </div>
        ))}
      </div>

      {messages.length <= 1 && (
        <div className="grid grid-cols-2 gap-2 mb-4">
          {suggestions.map((s, i) => (
            <button key={i} onClick={() => handleSend(s.text)} className="flex items-center gap-2 p-3 bg-white border border-gray-200 rounded-xl text-left text-sm text-gray-700 hover:border-teal-300 hover:shadow-sm transition-all">
              <div className={`w-8 h-8 rounded-lg ${s.color} flex items-center justify-center shrink-0`}>
                <s.icon className="w-4 h-4" />
              </div>
              {s.text}
            </button>
          ))}
        </div>
      )}

      {sending ? (
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-3">
          <span className="inline-block w-4 h-4 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
          {t.defaultAI}...
        </div>
      ) : null}

      {error ? (
        <div className="mb-3 bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 text-sm">{error}</div>
      ) : null}

      <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl p-2 shadow-sm">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder={t.askDefaultAI}
          className="flex-1 px-3 py-2 text-sm outline-none bg-transparent"
        />
        <button
          onClick={() => handleSend()}
          disabled={!input.trim() || sending}
          className="w-9 h-9 rounded-lg bg-teal-600 text-white flex items-center justify-center hover:bg-teal-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
