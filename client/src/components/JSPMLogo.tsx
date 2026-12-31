import jspmLogo from '../assets/jspm-logo.webp';

type LogoSize = 'sm' | 'md' | 'lg';

const SIZE_CLASSES: Record<LogoSize, string> = {
  sm: 'h-7 p-1 rounded-lg',
  md: 'h-10 p-1.5 rounded-xl',
  lg: 'h-14 sm:h-16 p-2 rounded-2xl',
};

export function JSPMLogo({
  size = 'md',
  className = '',
}: {
  size?: LogoSize;
  className?: string;
}) {
  return (
    <div
      className={`inline-flex items-center justify-center bg-white border border-slate-200/80 shadow-xs shrink-0 ${SIZE_CLASSES[size]} ${className}`}
    >
      <img
        src={jspmLogo}
        alt="JSPM Rajarshi Shahu College of Engineering, Pune"
        className="h-full w-auto object-contain select-none"
        draggable={false}
      />
    </div>
  );
}
