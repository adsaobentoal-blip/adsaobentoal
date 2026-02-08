
import React, { useState, useEffect, useRef } from 'react';
import { ViewState, Photo, Period, AdminStats } from './types';
import { INITIAL_PHOTOS, APP_CONFIG } from './constants';
import { Layout } from './components/Layout';
import { AdminPanel } from './components/AdminPanel';
import { analyzeSelfie, simulateSearch } from './services/geminiService';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewState>('HOME');
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [searchResults, setSearchResults] = useState<Photo[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState<Period | 'ALL'>('ALL');
  const [stats, setStats] = useState<AdminStats>({
    totalPhotos: 0,
    totalViews: 12450,
    storageUsed: '0 MB',
    activeUsers: 84
  });

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [selfie, setSelfie] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Carregar fotos do localStorage ao iniciar
  useEffect(() => {
    const savedPhotos = localStorage.getItem('conjoaad_photos');
    if (savedPhotos) {
      try {
        const parsed = JSON.parse(savedPhotos);
        // Só carrega se houver dados, senão mantém array vazio
        setPhotos(parsed || []);
      } catch (e) {
        console.error("Erro ao carregar fotos salvas:", e);
        setPhotos([]);
      }
    } else {
      setPhotos([]);
    }
  }, []);

  // Salvar fotos no localStorage sempre que houver mudança
  useEffect(() => {
    // Salvamos sempre, mesmo que seja um array vazio (para persistir a limpeza)
    try {
      localStorage.setItem('conjoaad_photos', JSON.stringify(photos));
    } catch (e) {
      console.warn("Espaço local esgotado, as fotos podem não persistir entre sessões.");
    }
    
    const totalSize = photos.reduce((acc, p) => acc + (parseFloat(p.size) || 0), 0);
    setStats(prev => ({ 
      ...prev, 
      totalPhotos: photos.length,
      storageUsed: totalSize.toFixed(1) + ' MB'
    }));
  }, [photos]);

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginEmail === APP_CONFIG.adminEmail && loginPass === APP_CONFIG.adminPass) {
      setCurrentView('ADMIN_DASHBOARD');
    } else {
      alert('Credenciais inválidas.');
    }
  };

  const handleSelfieUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        setSelfie(base64);
        setIsSearching(true);
        setCurrentView('RESULTS');

        const activePhotos = photos.filter(p => p.isActive);
        const isValid = await analyzeSelfie(base64);
        
        if (isValid) {
          const matchIndices = await simulateSearch(base64, activePhotos.length);
          const found = matchIndices.map(i => activePhotos[i]).filter(Boolean);
          setSearchResults(found);
        } else {
          alert('Não detectamos seu rosto. Tente novamente com mais luz.');
          setCurrentView('SEARCH');
        }
        setIsSearching(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const downloadImage = async (url: string, filename: string) => {
    try {
      const link = document.body.appendChild(document.createElement('a'));
      link.href = url;
      link.download = filename;
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      window.open(url, '_blank');
    }
  };

  const downloadAll = async () => {
    const toDownload = filteredResults;
    if (toDownload.length === 0) return;
    for (const photo of toDownload) {
      downloadImage(photo.url, `conjoaad-2026-${photo.id}.jpg`);
      await new Promise(r => setTimeout(r, 400));
    }
  };

  const filteredResults = selectedPeriod === 'ALL' 
    ? searchResults 
    : searchResults.filter(p => p.period === selectedPeriod);

  return (
    <Layout currentView={currentView} onNavigate={setCurrentView}>
      
      {currentView === 'HOME' && (
        <div className="relative overflow-hidden">
          <div className="floating-dove" style={{ animationDelay: '0s', top: '15%' }}>🕊️</div>
          <div className="floating-dove" style={{ animationDelay: '4s', top: '35%' }}>🕊️</div>
          <div className="floating-dove" style={{ animationDelay: '8s', top: '55%' }}>🕊️</div>
          <div className="floating-dove" style={{ animationDelay: '12s', top: '25%', fontSize: '18px' }}>🕊️</div>

          <div className="relative hero-pattern text-white pt-24 pb-32 md:pt-32 md:pb-40 px-4 flex flex-col items-center">
            <div className="absolute inset-0 shimmer-beam opacity-30"></div>
            <div className="absolute top-0 w-full h-full bg-gradient-to-b from-transparent to-[#3d1a10] opacity-50"></div>
            
            <div className="max-w-4xl mx-auto relative z-10 flex flex-col items-center">
              <div className="mb-4 flex flex-col items-center animate-bounce" style={{animationDuration: '3s'}}>
                 <span className="text-[#e2b007] font-bold text-lg uppercase tracking-[0.4em] mb-2">Uma</span>
                 <span className="bg-[#e2b007] text-[#3d1a10] px-4 py-1 font-bold text-sm tracking-widest mb-2 uppercase shadow-lg">Nova</span>
                 <span className="text-[#e2b007] font-bold text-lg uppercase tracking-[0.4em]">Pelo</span>
              </div>
              
              <div className="text-center relative">
                 <h2 className="font-script text-8xl md:text-[140px] text-white/90 -mb-8 md:-mb-14 relative z-20 drop-shadow-2xl">Vida</h2>
                 <h3 className="font-impact text-8xl md:text-[200px] leading-none text-[#e2b007] relative z-10 tracking-tighter drop-shadow-[0_15px_15px_rgba(0,0,0,0.6)]">PODER</h3>
                 <div className="flex flex-col items-center mt-[-15px] md:mt-[-40px]">
                    <span className="bg-[#e2b007] text-[#3d1a10] px-6 py-2 font-impact text-3xl md:text-5xl tracking-[0.2em] uppercase inline-block shadow-2xl transform -rotate-1">DO ESPÍRITO</span>
                    <h3 className="font-impact text-7xl md:text-[160px] leading-none text-[#e2b007] tracking-tighter mt-3 drop-shadow-[0_15px_15px_rgba(0,0,0,0.6)]">SANTO</h3>
                 </div>
              </div>

              <div className="mt-16 flex items-center gap-4 border-y border-[#e2b007]/40 py-6 w-full justify-center">
                 <span className="font-impact text-2xl md:text-4xl text-[#e2b007] tracking-[0.3em]">CONJOAAD 2026</span>
              </div>

              <p className="mt-8 text-white/80 text-sm md:text-lg uppercase tracking-[0.5em] font-bold">1 Samuel 10:6</p>

              <div className="mt-14 relative">
                <div className="absolute inset-0 bg-[#e2b007] blur-3xl opacity-30 group-hover:opacity-50 transition-opacity"></div>
                <button 
                  onClick={() => setCurrentView('SEARCH')}
                  className="relative z-10 bg-[#e2b007] text-[#3d1a10] px-14 py-6 rounded-xl font-black text-2xl hover:bg-white hover:scale-105 transition-all shadow-[0_25px_60px_rgba(226,176,7,0.4)] flex items-center justify-center gap-4 group uppercase tracking-tighter"
                >
                  <span>Encontrar Minhas Fotos</span>
                  <span className="group-hover:translate-x-1 transition-transform">🔥</span>
                </button>
              </div>
            </div>
          </div>

          <section className="py-24 max-w-6xl mx-auto px-4 relative">
             <div className="text-center mb-16">
                <h3 className="text-4xl font-impact tracking-widest text-[#3d1a10]">O Congresso em Detalhes</h3>
                <div className="w-32 h-1.5 bg-[#e2b007] mx-auto mt-6 shadow-[0_0_15px_#e2b007]"></div>
             </div>

             <div className="grid md:grid-cols-3 gap-12">
                {[
                  { icon: '📸', step: '01', title: 'Tire uma Selfie', text: 'Nossa tecnologia analisa seu rosto para cruzar com todos os registros do evento.' },
                  { icon: '⚡', step: '02', title: 'Busca em Segundos', text: 'O sistema vasculha milhares de fotos e te entrega apenas onde você aparece.' },
                  { icon: '💎', step: '03', title: 'Download Premium', text: 'Tenha acesso às fotos em qualidade original 4K sem qualquer marca d\'água.' },
                ].map((s, i) => (
                  <div key={i} className="bg-white/90 backdrop-blur-md p-10 rounded-3xl border border-gray-100 shadow-xl hover:shadow-2xl transition-all relative overflow-hidden group">
                    <div className="text-7xl font-impact text-gray-50 absolute -top-4 -right-4 group-hover:text-[#e2b007]/20 transition-colors">{s.step}</div>
                    <div className="text-4xl mb-6">{s.icon}</div>
                    <h4 className="font-black text-[#3d1a10] text-xl mb-4 uppercase tracking-tighter">{s.title}</h4>
                    <p className="text-gray-500 text-sm leading-relaxed font-medium">{s.text}</p>
                  </div>
                ))}
             </div>
          </section>
        </div>
      )}

      {(currentView === 'SEARCH' || currentView === 'RESULTS' || currentView === 'ADMIN_LOGIN') && (
        <div className="relative py-20 px-4">
             {currentView === 'SEARCH' && (
                <div className="max-w-3xl mx-auto text-center">
                  <div className="bg-white/95 backdrop-blur-xl p-12 rounded-[40px] shadow-2xl border border-[#e2b007]/20">
                    <div className="w-20 h-20 bg-gray-50 rounded-full mx-auto mb-8 flex items-center justify-center text-4xl shadow-inner animate-pulse">👤</div>
                    <h2 className="text-4xl font-impact tracking-widest text-[#3d1a10] mb-4">Reconhecimento Facial</h2>
                    <p className="text-gray-400 mb-12 text-sm uppercase tracking-widest font-bold">Inicie sua busca divina</p>
                    
                    <div 
                      className="border-3 border-dashed border-[#e2b007]/50 rounded-3xl p-16 flex flex-col items-center gap-8 hover:bg-[#fcf9f2] hover:border-[#e2b007] transition-all cursor-pointer group relative overflow-hidden"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <div className="absolute inset-0 bg-[#e2b007]/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                      <div className="w-24 h-24 rounded-[30px] gold-gradient flex items-center justify-center text-[#3d1a10] text-3xl shadow-2xl relative z-10 transform group-hover:rotate-12 transition-transform">
                        📤
                      </div>
                      <div className="relative z-10">
                        <p className="font-black text-[#3d1a10] text-2xl uppercase tracking-tighter">Escolher Minha Foto</p>
                        <p className="text-xs text-gray-400 mt-2 uppercase tracking-[0.3em] font-bold">JPG, PNG ou HEIC</p>
                      </div>
                      <input 
                        type="file" 
                        className="hidden" 
                        ref={fileInputRef} 
                        onChange={handleSelfieUpload}
                        accept="image/*"
                      />
                    </div>
                  </div>
                </div>
              )}

              {currentView === 'RESULTS' && (
                <div className="max-w-7xl mx-auto">
                  {isSearching ? (
                    <div className="text-center py-24">
                      <div className="relative w-48 h-48 mx-auto mb-12 overflow-hidden rounded-[40px] border-4 border-[#e2b007] shadow-[0_0_50px_rgba(226,176,7,0.5)]">
                        {selfie ? <img src={selfie} className="w-full h-full object-cover grayscale opacity-30" /> : <div className="w-full h-full bg-gray-100"></div>}
                        <div className="absolute inset-0 scanning-line"></div>
                      </div>
                      <h3 className="text-3xl font-impact tracking-[0.2em] text-[#3d1a10] animate-pulse">O Espírito está revelando...</h3>
                      <p className="text-[#e2b007] mt-4 text-xs uppercase tracking-[0.4em] font-black">Processando seu pedido celestial</p>
                    </div>
                  ) : (
                    <div>
                      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-8 mb-16">
                        <div>
                          <h2 className="text-5xl font-impact tracking-tighter text-[#3d1a10]">Seus <span className="text-[#e2b007]">Momentos</span></h2>
                          <p className="text-gray-400 mt-3 text-sm font-bold uppercase tracking-widest">Encontramos {filteredResults.length} registros para você</p>
                        </div>
                        
                        <div className="flex flex-wrap gap-4">
                          <select 
                            value={selectedPeriod}
                            onChange={(e) => setSelectedPeriod(e.target.value as any)}
                            className="bg-white border-2 border-gray-100 rounded-xl px-6 py-4 text-xs font-black text-[#3d1a10] outline-none focus:border-[#e2b007] uppercase tracking-widest shadow-sm"
                          >
                            <option value="ALL">Todos os Dias</option>
                            <option value={Period.PERIOD_1}>{Period.PERIOD_1}</option>
                            <option value={Period.PERIOD_2}>{Period.PERIOD_2}</option>
                            <option value={Period.PERIOD_3}>{Period.PERIOD_3}</option>
                          </select>
                          <button 
                            onClick={downloadAll}
                            disabled={filteredResults.length === 0}
                            className="bg-[#3d1a10] text-[#e2b007] px-8 py-4 rounded-xl font-black hover:bg-black transition-all flex items-center gap-3 disabled:opacity-50 text-xs uppercase tracking-widest shadow-2xl"
                          >
                            📥 Baixar Todos
                          </button>
                        </div>
                      </div>

                      {filteredResults.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
                          {filteredResults.map(photo => (
                            <div key={photo.id} className="group relative bg-white rounded-[35px] overflow-hidden shadow-xl border border-gray-100 hover:shadow-2xl transition-all hover:-translate-y-2 duration-500">
                              <div className="aspect-[4/3] overflow-hidden relative">
                                <img src={photo.url} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" alt="CONJOAAD" />
                                <div className="absolute top-6 right-6 bg-[#3d1a10]/90 text-[#e2b007] px-4 py-2 rounded-xl text-[10px] font-black tracking-widest uppercase backdrop-blur-md border border-[#e2b007]/20">
                                  {photo.period}
                                </div>
                              </div>
                              <div className="p-8">
                                <div className="flex justify-between items-center mb-6">
                                  <span className="text-[10px] font-black text-gray-300 uppercase tracking-[0.2em]">{photo.date}</span>
                                  <div className="flex gap-1">
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#e2b007]"></span>
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#e2b007] opacity-50"></span>
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#e2b007] opacity-25"></span>
                                  </div>
                                </div>
                                <div className="flex gap-3">
                                  <button 
                                    onClick={() => window.open(photo.url, '_blank')}
                                    className="flex-grow bg-gray-50 text-[#3d1a10] py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-[#3d1a10] hover:text-white transition-all"
                                  >
                                    Ver Foto
                                  </button>
                                  <button 
                                    onClick={() => downloadImage(photo.url, `conjoaad-2026-${photo.id}.jpg`)}
                                    className="bg-[#e2b007] text-[#3d1a10] px-6 rounded-2xl font-black hover:opacity-80 transition-opacity shadow-lg"
                                  >
                                    📥
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="bg-white/95 backdrop-blur-md p-24 rounded-[50px] text-center border border-gray-100 shadow-2xl">
                          <div className="text-6xl mb-8 grayscale">🕊️</div>
                          <h3 className="text-2xl font-black text-[#3d1a10] uppercase tracking-widest">Vaso não encontrado</h3>
                          <p className="text-gray-400 mt-4 text-sm font-medium">Não identificamos registros seus neste período. Tente outro!</p>
                          <button 
                            onClick={() => setCurrentView('SEARCH')}
                            className="mt-12 bg-[#3d1a10] text-[#e2b007] px-10 py-4 rounded-xl font-black uppercase tracking-widest text-xs hover:bg-black transition-all"
                          >
                            Nova Busca Facial
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {currentView === 'ADMIN_LOGIN' && (
                <div className="max-w-md mx-auto">
                  <div className="bg-[#3d1a10] p-12 rounded-[40px] text-white shadow-2xl border border-[#e2b007]/30 relative overflow-hidden">
                    <div className="absolute -top-10 -right-10 w-40 h-40 bg-[#e2b007] blur-[100px] opacity-20"></div>
                    <h2 className="text-3xl font-impact tracking-widest mb-3 uppercase">Painel Mestre</h2>
                    <p className="text-white/40 text-[10px] uppercase tracking-[0.5em] mb-10 font-black">Acesso Restrito</p>
                    
                    <form onSubmit={handleAdminLogin} className="space-y-8">
                      <div>
                        <label className="block text-[10px] font-black uppercase tracking-widest text-[#e2b007] mb-3">E-mail</label>
                        <input 
                          type="email" 
                          value={loginEmail}
                          onChange={(e) => setLoginEmail(e.target.value)}
                          className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-5 text-sm outline-none focus:border-[#e2b007] transition-all"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-black uppercase tracking-widest text-[#e2b007] mb-3">Senha</label>
                        <input 
                          type="password" 
                          value={loginPass}
                          onChange={(e) => setLoginPass(e.target.value)}
                          className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-5 text-sm outline-none focus:border-[#e2b007] transition-all"
                          required
                        />
                      </div>
                      <button 
                        type="submit"
                        className="w-full gold-gradient text-[#3d1a10] py-5 rounded-2xl font-black uppercase tracking-widest hover:brightness-110 transition-all shadow-2xl"
                      >
                        Acessar Portal
                      </button>
                    </form>
                  </div>
                </div>
              )}
        </div>
      )}

      {currentView === 'ADMIN_DASHBOARD' && (
        <AdminPanel 
          photos={photos} 
          stats={stats} 
          onAddPhotos={(newPhotos) => setPhotos(prev => [...newPhotos, ...prev])}
          onDeletePhoto={(id) => setPhotos(prev => prev.filter(p => p.id !== id))}
          onToggleStatus={(id) => setPhotos(prev => prev.map(p => p.id === id ? { ...p, isActive: !p.isActive } : p))}
        />
      )}

    </Layout>
  );
};

export default App;
