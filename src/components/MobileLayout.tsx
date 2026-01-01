import React from 'react';
import BottomNav from './BottomNav';
import MiniPlayer from './MiniPlayer';

interface MobileLayoutProps {
  children: React.ReactNode;
}

const MobileLayout: React.FC<MobileLayoutProps> = ({ children }) => {
  return (
    <div
      className="relative overflow-hidden bg-[rgb(5,5,16)] shadow-2xl flex flex-col mx-auto"
      style={{
        width: '375px',
        height: '812px',
        borderRadius: '40px',
        border: '8px solid rgb(30, 30, 35)'
      }}
    >
      {/* Status Bar Removed */}

      {/* Main Content Area */}
      <div className="flex-1 h-full overflow-y-auto no-scrollbar pb-24 relative z-10">
        {children}
      </div>

      {/* Decorative Background Glows */}
      <div className="absolute top-[-10%] left-[-20%] w-[300px] h-[300px] bg-primary rounded-full blur-[100px] opacity-20 pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-20%] w-[300px] h-[300px] bg-secondary rounded-full blur-[100px] opacity-10 pointer-events-none" />

      <MiniPlayer />
      <BottomNav />
    </div>
  );
};

export default MobileLayout;