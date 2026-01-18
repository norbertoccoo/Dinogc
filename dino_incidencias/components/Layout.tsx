
import React from 'react';

interface LayoutProps {
  children: React.ReactNode;
  title: string;
  onAdd: () => void;
  onRefresh: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, title, onAdd, onRefresh }) => {
  return (
    <div className="flex flex-col flex-grow overflow-hidden">
      <header className="bg-primary text-white shadow-lg sticky top-0 z-50 shrink-0">
        <div className="w-[99%] mx-auto px-2 py-3 md:py-4 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="bg-white/10 p-2 rounded-lg backdrop-blur-sm hidden sm:block">
              <i className="fas fa-clipboard-list text-xl"></i>
            </div>
            <div>
              <h1 className="text-lg md:text-xl font-black tracking-tight leading-tight">{title}</h1>
              <p className="text-[9px] uppercase tracking-widest opacity-70 font-bold hidden sm:block">Gestión Centralizada de Incidencias</p>
            </div>
          </div>
          <div className="flex items-center space-x-2 md:space-x-3">
            <button 
              onClick={onRefresh}
              className="w-10 h-10 flex items-center justify-center hover:bg-white/10 rounded-xl transition-all active:bg-white/20"
              title="Refrescar"
            >
              <i className="fas fa-sync-alt text-sm"></i>
            </button>
            <button 
              onClick={onAdd}
              className="bg-white text-primary hover:bg-slate-100 px-3 md:px-5 py-2 md:py-2.5 rounded-xl font-bold text-xs md:text-sm flex items-center space-x-2 transition-all shadow-lg active:scale-95 whitespace-nowrap"
            >
              <i className="fas fa-plus"></i>
              <span className="hidden xs:inline">Nuevo Registro</span>
              <span className="inline xs:hidden">Nuevo</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-grow w-[99%] mx-auto py-4 md:py-6 overflow-y-auto">
        {children}
      </main>
    </div>
  );
};

export default Layout;
