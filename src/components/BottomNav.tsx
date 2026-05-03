import { useState, useRef, useEffect } from 'react';
import { Home, PlusCircle, Settings, IndianRupee, FileText, Package, Megaphone, BarChart3, MoreHorizontal, X } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { t, useLangStore } from '@/lib/i18n';

const BottomNav = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const lang = useLangStore((s) => s.lang);
  const [moreOpen, setMoreOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const mainTabs = [
    { path: '/', icon: Home, label: t('nav.home', lang) },
    { path: '/entry', icon: PlusCircle, label: t('nav.add', lang) },
    { path: '/credit', icon: IndianRupee, label: t('nav.credit', lang) },
    { path: '/receipt', icon: FileText, label: t('nav.receipt', lang) },
  ];

  const moreTabs = [
    { path: '/inventory', icon: Package, label: t('nav.inventory', lang) },
    { path: '/summary', icon: BarChart3, label: t('nav.summary', lang) },
    { path: '/chart', icon: BarChart3, label: t('chart.title', lang).replace(/📈\s?/, '') },
    { path: '/messages', icon: Megaphone, label: t('nav.market', lang) },
    { path: '/settings', icon: Settings, label: t('nav.settings', lang) },
  ];

  const isMoreActive = moreTabs.some((t) => location.pathname === t.path);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    if (moreOpen) document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [moreOpen]);

  const handleNav = (path: string) => {
    navigate(path);
    setMoreOpen(false);
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50" ref={menuRef}>
      {/* More menu popup */}
      {moreOpen && (
        <div className="absolute bottom-[68px] right-2 w-48 bg-card/95 backdrop-blur-xl rounded-2xl border border-border/40 shadow-xl p-2 animate-scale-in">
          {moreTabs.map((tab) => {
            const active = location.pathname === tab.path;
            return (
              <button
                key={tab.path}
                onClick={() => handleNav(tab.path)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  active ? 'text-primary bg-primary/10 font-bold' : 'text-foreground hover:bg-muted/50'
                }`}
              >
                <tab.icon size={18} strokeWidth={active ? 2.5 : 2} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Bottom bar */}
      <div className="bg-card/80 backdrop-blur-xl border-t border-border/30 px-2 pb-safe">
        <div className="flex justify-around items-center h-16 max-w-md mx-auto">
          {mainTabs.map((tab) => {
            const active = location.pathname === tab.path;
            return (
              <button
                key={tab.path}
                onClick={() => handleNav(tab.path)}
                className={`flex flex-col items-center gap-1 px-2 py-2 rounded-xl transition-all duration-300 ${
                  active ? 'text-primary scale-110' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <div className={`transition-all duration-300 ${active ? 'drop-shadow-[0_0_8px_hsl(24,92%,48%,0.5)]' : ''}`}>
                  <tab.icon size={20} strokeWidth={active ? 2.5 : 2} />
                </div>
                <span className={`text-[10px] font-medium transition-all duration-300 ${active ? 'font-bold' : ''}`}>{tab.label}</span>
                {active && <div className="w-1 h-1 rounded-full bg-primary animate-scale-in" />}
              </button>
            );
          })}

          {/* More button */}
          <button
            onClick={() => setMoreOpen(!moreOpen)}
            className={`flex flex-col items-center gap-1 px-2 py-2 rounded-xl transition-all duration-300 ${
              moreOpen || isMoreActive ? 'text-primary scale-110' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <div className={`transition-all duration-300 ${isMoreActive ? 'drop-shadow-[0_0_8px_hsl(24,92%,48%,0.5)]' : ''}`}>
              {moreOpen ? <X size={20} strokeWidth={2.5} /> : <MoreHorizontal size={20} strokeWidth={isMoreActive ? 2.5 : 2} />}
            </div>
            <span className={`text-[10px] font-medium transition-all duration-300 ${isMoreActive ? 'font-bold' : ''}`}>
              {t('nav.more', lang)}
            </span>
            {isMoreActive && !moreOpen && <div className="w-1 h-1 rounded-full bg-primary animate-scale-in" />}
          </button>
        </div>
      </div>
    </nav>
  );
};

export default BottomNav;
