import { useLanguage } from '../context/LanguageContext';

// Arabic labels for the status values the API returns, so a badge never shows English inside an
// Arabic screen. Unknown values fall back to whatever the API sent.
const arLabels = {
  draft: 'مسودة',
  posted: 'مرحّل',
  cancelled: 'ملغى',
  'in transit': 'في الطريق',
  received: 'مستلم',
  partial: 'جزئي',
  completed: 'مكتمل',
  pending: 'معلّق',
  active: 'نشط',
  inactive: 'موقوف',
  arrived: 'وصل',
  cleared: 'تم التخليص',
  paid: 'مدفوع',
  unpaid: 'غير مدفوع',
  processing: 'قيد التنفيذ',
  suspended: 'موقوف',
  converted: 'محوّل',
  expired: 'منتهي',
  open: 'مفتوح',
  resolved: 'تمت التسوية',
  'written off': 'مشطوب',
  'under review': 'تحت المراجعة',
};

const variants = {
  active: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  inactive: 'bg-gray-50 text-gray-600 ring-gray-500/20',
  pending: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  draft: 'bg-blue-50 text-blue-700 ring-blue-600/20',
  posted: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  cancelled: 'bg-red-50 text-red-700 ring-red-600/20',
  'in transit': 'bg-blue-50 text-blue-700 ring-blue-600/20',
  arrived: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  cleared: 'bg-teal-50 text-teal-700 ring-teal-600/20',
  paid: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  partial: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  unpaid: 'bg-red-50 text-red-700 ring-red-600/20',
  completed: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  processing: 'bg-blue-50 text-blue-700 ring-blue-600/20',
  suspended: 'bg-red-50 text-red-700 ring-red-600/20',
};

export default function StatusBadge({ status, label: labelProp }) {
  const { lang } = useLanguage();
  const key = String(status).toLowerCase();
  const classes = variants[key] || variants.inactive;
  const label = labelProp || (lang === 'ar' ? arLabels[key] || status : status);

  return (
    <span className={`inline-flex items-center whitespace-nowrap px-2 py-0.5 rounded-full text-xs font-medium ring-1 ring-inset ${classes}`}>
      {label}
    </span>
  );
}
