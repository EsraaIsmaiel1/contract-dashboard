import { FileText } from 'lucide-react';

const sizes = {
  sm: { box: 'w-8 h-8 rounded-lg', icon: 'w-5 h-5', text: 'text-base' },
  lg: { box: 'w-16 h-16 rounded-xl', icon: 'w-8 h-8', text: 'text-2xl' },
};

/** ContractFlow mark (indigo tile + document glyph), optionally with the wordmark. */
export function Logo({
  size = 'sm',
  showName = true,
  className = '',
}: {
  size?: keyof typeof sizes;
  showName?: boolean;
  className?: string;
}) {
  const s = sizes[size];
  return (
    <div
      className={`flex items-center gap-2 ${size === 'lg' ? 'flex-col gap-4' : ''} ${className}`}
    >
      <div className={`${s.box} bg-indigo-600 flex items-center justify-center shrink-0`}>
        <FileText className={`${s.icon} text-white`} aria-hidden />
      </div>
      {showName && <span className={`${s.text} font-semibold text-gray-900`}>ContractFlow</span>}
    </div>
  );
}
