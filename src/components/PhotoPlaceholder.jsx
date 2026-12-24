import { ImageOff } from 'lucide-react';

export default function PhotoPlaceholder({ label = 'Photo not yet available', className = '' }) {
  return (
    <div
      role="img"
      aria-label={label}
      className={`w-full h-full flex flex-col items-center justify-center gap-2 p-2 text-center bg-gradient-to-br from-cyan-50 to-purple-50 border-2 border-dashed border-gray-300 rounded-[inherit] text-gray-500 ${className}`}
    >
      <ImageOff className="w-8 h-8 shrink-0" aria-hidden="true" />
      <span className="text-xs font-medium leading-tight">{label}</span>
    </div>
  );
}
