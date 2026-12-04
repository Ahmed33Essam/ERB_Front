import { useState } from 'react';
import { MessageCircle, Send, Phone, Settings, Users, Clock, CheckCheck, Bot, ToggleLeft, ToggleRight, FileText } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const conversations = [
  { id: 1, name: 'Ahmed Trading Co.', phone: '+244 923 456 789', lastMessage: 'Your invoice INV-2026-001 is ready. Total: USD 4,250.00', time: '10:30 AM', unread: 2, status: 'active' },
  { id: 2, name: 'Global Imports SA', phone: '+244 912 345 678', lastMessage: 'Container CNT-2026-003 has arrived at port', time: '9:45 AM', unread: 0, status: 'active' },
  { id: 3, name: 'Cabinda Wholesale', phone: '+244 934 567 890', lastMessage: 'Payment of USD 5,000 confirmed. Thank you!', time: 'Yesterday', unread: 0, status: 'active' },
  { id: 4, name: 'Lobito Marine Supplies', phone: '+244 945 678 901', lastMessage: 'Could you share the latest product catalog?', time: 'Yesterday', unread: 1, status: 'active' },
  { id: 5, name: 'Namibe Distributors', phone: '+244 956 789 012', lastMessage: 'Order confirmed. Delivery scheduled for Monday.', time: 'Nov 28', unread: 0, status: 'active' },
];

const templatesList = [
  { id: 1, name: 'Invoice Notification', content: 'Your invoice {invoice_ref} is ready. Total: {amount}. View details at {link}', usageCount: 145 },
  { id: 2, name: 'Payment Confirmation', content: 'Payment of {amount} received. Thank you for your business!', usageCount: 98 },
  { id: 3, name: 'Container Arrival', content: 'Container {container_ref} has arrived at {port}. Expected clearance: {date}', usageCount: 32 },
  { id: 4, name: 'Payment Reminder', content: 'Reminder: Invoice {invoice_ref} of {amount} is due on {date}. Please arrange payment.', usageCount: 67 },
];

export default function WhatsAppAgent() {
  const [tab, setTab] = useState('conversations');
  const [autoReply, setAutoReply] = useState(true);
  const { t } = useLanguage();

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between opacity-0 animate-slide-up">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-lg">
            <MessageCircle className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{t.whatsappAgent}</h1>
            <p className="text-sm text-gray-500">{t.automatedComms}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-sm">
            <span className="text-gray-500">{t.autoReply}</span>
            <button onClick={() => setAutoReply(!autoReply)} className="text-teal-600">
              {autoReply ? <ToggleRight className="w-8 h-8" /> : <ToggleLeft className="w-8 h-8 text-gray-400" />}
            </button>
          </div>
          <button className="flex items-center gap-1.5 px-3 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all">
            <Settings className="w-4 h-4" />
            {t.settings}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 opacity-0 animate-slide-up" style={{ animationDelay: '0.05s' }}>
        {[
          { label: t.activeConversations, value: '24', icon: MessageCircle, color: 'text-green-600' },
          { label: t.messagesToday, value: '156', icon: Send, color: 'text-blue-600' },
          { label: t.autoRepliesSent, value: '89', icon: Bot, color: 'text-teal-600' },
          { label: t.avgResponseTime, value: '2.3 min', icon: Clock, color: 'text-purple-600' },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
            <div className="flex items-center justify-between mb-1">
              <div className="text-sm text-gray-500">{s.label}</div>
              <s.icon className="w-4 h-4 text-gray-300" />
            </div>
            <div className={`text-xl font-bold ${s.color}`}>{s.value}</div>
          </div>
        ))}
      </div>

      <div className="flex gap-1 bg-gray-100 rounded-lg p-0.5 w-fit opacity-0 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        {[
          { key: 'conversations', label: t.conversations, icon: MessageCircle },
          { key: 'templates', label: t.templates, icon: FileText },
          { key: 'contacts', label: t.contacts, icon: Users },
        ].map((item) => (
          <button
            key={item.key}
            onClick={() => setTab(item.key)}
            className={`flex items-center gap-1.5 px-4 py-1.5 text-sm font-medium rounded-md transition-all duration-200 ${
              tab === item.key ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'conversations' && (
        <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100 opacity-0 animate-slide-up" style={{ animationDelay: '0.15s' }}>
          {conversations.map((conv) => (
            <div key={conv.id} className="flex items-center gap-4 p-4 hover:bg-gray-50 cursor-pointer transition-colors">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-white font-semibold text-sm shrink-0">
                {conv.name.split(' ').map(w => w[0]).slice(0, 2).join('')}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-0.5">
                  <h4 className="font-medium text-gray-900 text-sm">{conv.name}</h4>
                  <span className="text-xs text-gray-400">{conv.time}</span>
                </div>
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-500 truncate pr-4">
                    <CheckCheck className="w-3.5 h-3.5 text-blue-500 inline mr-1" />
                    {conv.lastMessage}
                  </p>
                  {conv.unread > 0 && (
                    <span className="w-5 h-5 bg-green-500 text-white text-xs font-bold rounded-full flex items-center justify-center shrink-0">
                      {conv.unread}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'templates' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 opacity-0 animate-slide-up" style={{ animationDelay: '0.15s' }}>
          {templatesList.map((tpl) => (
            <div key={tpl.id} className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium text-gray-900 text-sm">{tpl.name}</h4>
                <span className="text-xs text-gray-400">{tpl.usageCount} uses</span>
              </div>
              <p className="text-sm text-gray-500 bg-gray-50 rounded-lg p-3 font-mono leading-relaxed">{tpl.content}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'contacts' && (
        <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100 opacity-0 animate-slide-up" style={{ animationDelay: '0.15s' }}>
          {conversations.map((conv) => (
            <div key={conv.id} className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-white font-semibold text-sm">
                  {conv.name.split(' ').map(w => w[0]).slice(0, 2).join('')}
                </div>
                <div>
                  <h4 className="font-medium text-gray-900 text-sm">{conv.name}</h4>
                  <p className="text-xs text-gray-400">{conv.phone}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-all">
                  <Phone className="w-4 h-4" />
                </button>
                <button className="p-2 text-gray-400 hover:text-teal-600 hover:bg-teal-50 rounded-lg transition-all">
                  <MessageCircle className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
