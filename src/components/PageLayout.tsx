import { type ReactNode } from 'react';
import ParticleBackground from './ParticleBackground';
import Navbar from './Navbar';

interface PageLayoutProps {
  children: ReactNode;
  showNavbar?: boolean;
  fullScreen?: boolean;
}

export default function PageLayout({ children, showNavbar = true, fullScreen = false }: PageLayoutProps) {
  return (
    <div className="relative min-h-screen text-white">
      <ParticleBackground />
      {showNavbar && <Navbar />}
      <main className={fullScreen ? 'pt-16 h-[calc(100vh-4rem)]' : 'pt-16'}>
        {children}
      </main>
    </div>
  );
}
