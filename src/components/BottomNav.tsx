import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Search, Music2, Settings, BarChart2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const BottomNav = () => {
  const location = useLocation();
  const currentPath = location.pathname;

  const navItems = [
    { path: '/library', icon: Home, label: 'Home' },
    { path: '/search', icon: Search, label: 'Search' },
    { path: '/player', icon: Music2, label: 'Player', isMain: true },
    { path: '/equalizer', icon: BarChart2, label: 'EQ' },
    { path: '/settings', icon: Settings, label: 'Settings' }, // Using settings page placeholder
  ];

  // Don't show nav on splash screen
  if (currentPath === '/') return null;

  return (
    <div className="absolute bottom-0 left-0 w-full px-4 pb-6 pt-2 z-50">
      <div className="glass-panel mx-auto w-full h-16 rounded-full flex items-center justify-between px-1 relative shadow-custom backdrop-blur-xl">
        {navItems.map((item) => {
          const isActive = currentPath === item.path;
          const Icon = item.icon;
          
          if (item.isMain) {
            return (
              <div key={item.path} className="relative -top-6">
                <Link to={item.path}>
                  <div className={cn(
                    "w-14 h-14 rounded-full flex items-center justify-center transition-all duration-300 shadow-lg",
                    isActive 
                      ? "bg-gradient-to-tr from-primary to-accent scale-110 shadow-[0_0_20px_rgba(192,38,211,0.5)]" 
                      : "bg-background border border-border"
                  )}>
                    <Icon 
                      size={24} 
                      className={cn("text-white", isActive && "animate-pulse")} 
                    />
                  </div>
                </Link>
              </div>
            );
          }

          return (
            <Link
              key={item.path}
              to={item.path}
              className="flex flex-col items-center justify-center w-12 h-12"
            >
              <Icon 
                size={20} 
                className={cn(
                  "transition-all duration-300",
                  isActive ? "text-secondary drop-shadow-[0_0_8px_rgba(0,255,255,0.6)]" : "text-muted-foreground"
                )} 
              />
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default BottomNav;