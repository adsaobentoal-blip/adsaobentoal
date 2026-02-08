
import React from 'react';
import { ViewState } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  currentView: ViewState;
  onNavigate: (view: ViewState) => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, currentView, onNavigate }) => {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-50 bg-[#3d1a10] text-white shadow-lg border-b border-[#e2b007]/30">
        <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between">
          <div 
            className="flex items-center gap-3 cursor-pointer group"
            onClick={() => onNavigate('HOME')}
          >
            <div className="w-10 h-10 rounded-lg gold-gradient flex items-center justify-center text-[#3d1a10] font-bold text-xl shadow-lg group-hover:scale-110 transition-transform">
              🔥
            </div>
            <div>
              <h1 className="font-impact text-2xl tracking-widest group-hover:text-[#e2b007] transition-colors">
                CONJOAAD <span className="text-[#e2b007]">2026</span>
              </h1>
              <p className="text-[9px] uppercase tracking-[0.3em] text-white/60 font-bold">1 Samuel 10:6</p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-8 font-medium text-xs uppercase tracking-widest">
            <button 
              onClick={() => onNavigate('HOME')}
              className={`hover:text-[#e2b007] transition-colors ${currentView === 'HOME' ? 'text-[#e2b007]' : ''}`}
            >
              Início
            </button>
            <button 
              onClick={() => onNavigate('SEARCH')}
              className={`hover:text-[#e2b007] transition-colors ${currentView === 'SEARCH' ? 'text-[#e2b007]' : ''}`}
            >
              Buscar Fotos
            </button>
            <button 
              onClick={() => onNavigate('ADMIN_LOGIN')}
              className="bg-[#e2b007] text-[#3d1a10] px-6 py-2 rounded-md font-black hover:bg-white transition-all transform hover:scale-105"
            >
              Admin
            </button>
          </nav>

          <button className="md:hidden text-[#e2b007]" onClick={() => onNavigate('SEARCH')}>
             <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
             </svg>
          </button>
        </div>
      </header>

      <main className="flex-grow">
        {children}
      </main>

      <footer className="bg-[#1a0b07] text-gray-400 py-12 border-t border-[#e2b007]/20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-12 text-center md:text-left">
            <div>
              <h3 className="text-white font-impact text-2xl tracking-widest mb-4">CONJOAAD 2026</h3>
              <p className="text-sm leading-relaxed opacity-70">
                Uma vida nova pelo poder do Espírito Santo. 
                Tecnologia unida ao propósito para eternizar seus melhores momentos.
              </p>
            </div>
            <div>
              <h4 className="text-[#e2b007] font-bold mb-4 uppercase tracking-widest text-sm">Links Rápidos</h4>
              <ul className="space-y-2 text-sm">
                <li><button onClick={() => onNavigate('HOME')} className="hover:text-white">Início</button></li>
                <li><button onClick={() => onNavigate('SEARCH')} className="hover:text-white">Buscar Minhas Fotos</button></li>
                <li><button onClick={() => onNavigate('ADMIN_LOGIN')} className="hover:text-white">Administração</button></li>
              </ul>
            </div>
            <div>
              <h4 className="text-[#e2b007] font-bold mb-4 uppercase tracking-widest text-sm">Contato & Suporte</h4>
              <a 
                href="https://instagram.com/miqueiiasandrade" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-sm opacity-70 hover:text-[#e2b007] transition-colors block mb-2"
              >
                Instagram: @miqueiiasandrade
              </a>
              <div className="flex justify-center md:justify-start gap-4 mt-4">
                 <span className="text-[#e2b007]">🌿</span>
                 <span className="text-[#e2b007]">🔥</span>
                 <span className="text-[#e2b007]">🕊️</span>
              </div>
              <div className="mt-6 pt-6 border-t border-white/5">
                <p className="text-[10px] font-bold uppercase tracking-widest text-white/40">Desenvolvido por</p>
                <p className="text-xs font-black text-[#e2b007] tracking-widest uppercase mt-1">Miquéias Andrade</p>
              </div>
            </div>
          </div>
          <div className="mt-12 pt-8 border-t border-white/5 text-center text-[10px] uppercase tracking-[0.3em] opacity-40">
            &copy; 2026 CONJOAAD EVANGÉLICO. Todos os direitos reservados.
          </div>
        </div>
      </footer>
    </div>
  );
};
