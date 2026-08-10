import { Bot, MessageSquare } from 'lucide-react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
}

const sizeMap = {
  sm: { badge: 'w-8 h-8', icon: 16, text: 'text-base' },
  md: { badge: 'w-10 h-10', icon: 20, text: 'text-lg' },
  lg: { badge: 'w-16 h-16', icon: 32, text: 'text-2xl' },
  xl: { badge: 'w-24 h-24', icon: 48, text: 'text-3xl' },
};

export default function Logo({ size = 'md', showText = true }: LogoProps) {
  const s = sizeMap[size];
  return (
    <div className="flex items-center gap-3">
      <div
        className={`${s.badge} relative flex items-center justify-center rounded-xl glass-strong neon-glow-sm group transition-all duration-300 hover:neon-glow`}
      >
        <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-neon-blue/10 to-neon-royal/5" />
        <div className="relative flex items-center justify-center">
          <MessageSquare
            size={s.icon}
            className="absolute text-neon-blue/80"
            strokeWidth={1.5}
          />
          <Bot
            size={s.icon * 0.7}
            className="relative text-white"
            strokeWidth={2}
          />
        </div>
        <div className="absolute -inset-0.5 rounded-xl bg-gradient-to-br from-neon-blue/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10 blur-sm" />
      </div>
      {showText && (
        <div className="flex flex-col leading-none">
          <span className={`${s.text} font-display font-bold tracking-tight text-white`}>
            Interview<span className="gradient-text">Agent</span>
          </span>
          {size === 'md' || size === 'lg' || size === 'xl' ? (
            <span className="text-[10px] uppercase tracking-[0.2em] text-neon-blue/60 mt-0.5">
              AI Interview Platform
            </span>
          ) : null}
        </div>
      )}
    </div>
  );
}
