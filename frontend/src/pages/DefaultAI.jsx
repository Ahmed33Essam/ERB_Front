import { useState } from 'react';
import { Send, Bot, User, Sparkles, TrendingUp, Package, Users, Lightbulb } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const suggestions = [
  { icon: TrendingUp, text: 'Show me sales trends for November', color: 'text-emerald-600 bg-emerald-50' },
  { icon: Package, text: 'Which products have low stock?', color: 'text-amber-600 bg-amber-50' },
  { icon: Users, text: 'List customers with overdue payments', color: 'text-red-600 bg-red-50' },
  { icon: Lightbulb, text: 'Suggest pricing strategy for top products', color: 'text-purple-600 bg-purple-50' },
];

const chatHistory = [
  { role: 'assistant', content: 'Hello! I\'m DEFAULT AI, your business intelligence assistant. I can help you analyze sales data, inventory levels, customer insights, and more. What would you like to know?' },
  { role: 'user', content: 'What were our total sales this month?' },
  { role: 'assistant', content: 'Based on the November 2026 data:\n\n• Total Sales: USD 42,550.00 across 10 invoices\n• Paid: 6 invoices (USD 33,850.00)\n• Partial: 2 invoices (USD 21,500.00)\n• Unpaid: 2 invoices (USD 2,750.00)\n\nTop customers by revenue:\n1. Lobito Marine Supplies — USD 15,400\n2. Cabinda Wholesale — USD 8,750\n3. Casa Nova Comercial — USD 6,100\n\nWould you like me to drill deeper into any of these numbers?' },
  { role: 'user', content: 'Which products are selling the most?' },
  { role: 'assistant', content: 'Here are the top-selling products for November 2026:\n\n1. Product 1 — 45 units sold\n2. Product 2 — 32 units sold\n3. Product 4 — 28 units sold\n4. Product 3 — 15 units sold\n5. Product 11 — 12 units sold\n\nNotably, Product 1 has been the bestseller for 3 consecutive months. Consider increasing the order quantity for the next container shipment.' },
];

export default function DefaultAI() {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState(chatHistory);
  const { t } = useLanguage();

  const handleSend = () => {
    if (!input.trim()) return;
    setMessages([...messages, { role: 'user', content: input }]);
    setInput('');
    setTimeout(() => {
      setMessages(prev => [...prev, { role: 'assistant', content: 'I\'m analyzing your request. This is a demo — in production, DEFAULT AI would connect to your live business data to provide real-time insights and recommendations.' }]);
    }, 1000);
  };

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
            <button key={i} onClick={() => setInput(s.text)} className="flex items-center gap-2 p-3 bg-white border border-gray-200 rounded-xl text-left text-sm text-gray-700 hover:border-teal-300 hover:shadow-sm transition-all">
              <div className={`w-8 h-8 rounded-lg ${s.color} flex items-center justify-center shrink-0`}>
                <s.icon className="w-4 h-4" />
              </div>
              {s.text}
            </button>
          ))}
        </div>
      )}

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
          onClick={handleSend}
          disabled={!input.trim()}
          className="w-9 h-9 rounded-lg bg-teal-600 text-white flex items-center justify-center hover:bg-teal-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
