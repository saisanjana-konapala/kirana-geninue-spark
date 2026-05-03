import { ReactNode } from 'react';
import BottomNav from './BottomNav';
import LanguageToggle from './LanguageToggle';

interface PageShellProps {
  title: string;
  children: ReactNode;
  subtitle?: string;
  bgImage?: string;
}

const PageShell = ({ title, subtitle, children, bgImage }: PageShellProps) => {
  return (
    <div className="min-h-screen bg-background pb-20 max-w-lg mx-auto relative">
      {bgImage && (
        <div
          className="page-bg"
          style={{ backgroundImage: `url(${bgImage})` }}
        />
      )}
      <header className="sticky top-0 bg-background/80 backdrop-blur-xl z-40 px-4 pt-5 pb-3 border-b border-border/30">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-extrabold text-foreground leading-tight animate-fade-in">{title}</h1>
            {subtitle && <p className="text-xs text-muted-foreground mt-0.5 font-medium animate-fade-in">{subtitle}</p>}
          </div>
          <LanguageToggle />
        </div>
      </header>
      <main className="px-4 py-3 space-y-3 relative z-10">{children}</main>
      <BottomNav />
    </div>
  );
};

export default PageShell;