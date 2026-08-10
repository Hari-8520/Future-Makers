import { useMemo } from 'react';

interface ParticleBackgroundProps {
  density?: number;
  showGrid?: boolean;
  showGlow?: boolean;
}

interface Particle {
  left: number;
  top: number;
  size: number;
  duration: number;
  delay: number;
}

export default function ParticleBackground({
  density = 30,
  showGrid = true,
  showGlow = true,
}: ParticleBackgroundProps) {
  const particles = useMemo<Particle[]>(() => {
    return Array.from({ length: density }, () => ({
      left: Math.random() * 100,
      top: 100 + Math.random() * 20,
      size: 1 + Math.random() * 3,
      duration: 15 + Math.random() * 20,
      delay: Math.random() * 20,
    }));
  }, [density]);

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
      <div className="absolute inset-0 bg-black" />
      {showGrid && <div className="absolute inset-0 grid-bg-animated opacity-60" />}
      {showGlow && (
        <>
          <div className="absolute top-0 left-1/4 w-[600px] h-[600px] rounded-full bg-neon-blue/8 blur-[120px]" />
          <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] rounded-full bg-neon-royal/6 blur-[100px]" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full bg-neon-blue/4 blur-[80px]" />
        </>
      )}
      {particles.map((p, i) => (
        <div
          key={i}
          className="absolute rounded-full bg-neon-blue/40"
          style={{
            left: `${p.left}%`,
            top: `${p.top}%`,
            width: `${p.size}px`,
            height: `${p.size}px`,
            boxShadow: `0 0 ${p.size * 4}px rgba(0, 191, 255, 0.6)`,
            animation: `float-particle ${p.duration}s linear ${p.delay}s infinite`,
          }}
        />
      ))}
    </div>
  );
}
