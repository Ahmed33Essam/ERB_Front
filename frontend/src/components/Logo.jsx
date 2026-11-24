export default function Logo({ variant = 'dark', size = 'md' }) {
  const sizes = {
    sm: 'text-xl',
    md: 'text-2xl',
    lg: 'text-3xl',
    xl: 'text-4xl',
  };

  const textColor = variant === 'dark' ? 'text-white' : 'text-navy-900';
  const accentColor = 'text-teal-500';

  return (
    <div>
      <h1 className={`${sizes[size]} font-extrabold tracking-tight ${textColor}`}>
        DEFA<span className={accentColor}>U</span>LT
      </h1>
      <p className={`text-xs tracking-wide mt-0.5 ${variant === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
        Trade & Inventory Management System
      </p>
    </div>
  );
}
