
import React, { useState, useRef } from 'react';
import { Photo, Period, AdminStats } from '../types';

interface AdminPanelProps {
  photos: Photo[];
  stats: AdminStats;
  onAddPhotos: (newPhotos: Photo[]) => void;
  onDeletePhoto: (id: string) => void;
  onToggleStatus: (id: string) => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ photos, stats, onAddPhotos, onDeletePhoto, onToggleStatus }) => {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploadTarget, setUploadTarget] = useState<Period | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = (file: File, period: Period): Promise<Photo> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (!reader.result) {
          reject(new Error("Falha ao ler arquivo."));
          return;
        }
        resolve({
          id: Math.random().toString(36).substr(2, 9),
          url: reader.result as string, 
          period: period,
          date: new Date().toISOString().split('T')[0],
          isActive: true,
          size: (file.size / 1024 / 1024).toFixed(1) + ' MB'
        });
      };
      reader.onerror = () => reject(new Error("Erro no FileReader"));
      reader.readAsDataURL(file);
    });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    const currentTarget = uploadTarget;
    
    if (!files || !currentTarget || files.length === 0) {
      setUploading(false);
      setUploadTarget(null);
      return;
    }

    // Wrap the processing logic in try-catch as per the original structure
    try {
      setUploading(true);
      setProgress(5);
      
      const newPhotos: Photo[] = [];
      // Fix: Cast the result of Array.from(files) to File[] to ensure correct typing during iteration
      const filesArray = Array.from(files) as File[];
      
      for (let i = 0; i < filesArray.length; i++) {
        try {
          const photo = await processFile(filesArray[i], currentTarget);
          newPhotos.push(photo);
        } catch (err) {
          console.error(`Erro ao processar arquivo ${i}:`, err);
        }
        setProgress(5 + Math.floor(((i + 1) / filesArray.length) * 95));
      }

      if (newPhotos.length > 0) {
        onAddPhotos(newPhotos);
      } else {
        alert("Nenhuma foto foi processada. Tente formatos JPG ou PNG.");
      }
    } catch (error) {
      console.error("Upload crash:", error);
      alert("Erro crítico no upload. Tente enviar menos fotos por vez.");
    } finally {
      setUploading(false);
      setProgress(0);
      setUploadTarget(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const triggerUpload = (period: Period) => {
    setUploadTarget(period);
    // Use requestAnimationFrame for smoother state transition before opening dialog
    requestAnimationFrame(() => {
      if (fileInputRef.current) {
        fileInputRef.current.click();
      }
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 relative z-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 mb-16">
        <div>
          <h2 className="text-5xl font-impact tracking-tighter text-[#3d1a10]">Portal Administrativo</h2>
          <p className="text-[#e2b007] text-[10px] uppercase tracking-[0.5em] font-black mt-2">Gestão Galeria CONJOAAD</p>
        </div>
        
        <div className="flex gap-6">
          <div className="bg-white px-8 py-5 rounded-3xl shadow-xl border border-gray-50 flex items-center gap-10">
            <div className="text-center">
              <div className="text-3xl font-impact text-[#3d1a10]">{stats.totalPhotos}</div>
              <div className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Total Fotos</div>
            </div>
            <div className="w-px h-10 bg-gray-100"></div>
            <div className="text-center">
              <div className="text-3xl font-impact text-[#3d1a10]">{stats.storageUsed}</div>
              <div className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Memória</div>
            </div>
          </div>
        </div>
      </div>

      <div className="mb-16">
        <h3 className="text-[11px] font-black text-[#3d1a10] uppercase tracking-[0.4em] mb-8 border-b-2 border-[#e2b007]/20 pb-4 inline-block">Separação por Períodos</h3>
        <div className="grid md:grid-cols-3 gap-8">
          {[Period.PERIOD_1, Period.PERIOD_2, Period.PERIOD_3].map((p) => (
            <div key={p} className="bg-white p-8 rounded-[35px] shadow-lg border border-gray-50 hover:border-[#e2b007] transition-all flex flex-col items-center text-center group">
              <div className="w-20 h-20 rounded-3xl bg-gray-50 flex items-center justify-center text-3xl mb-6 group-hover:bg-[#e2b007]/10 transition-colors">
                📂
              </div>
              <div className="text-lg font-impact text-[#3d1a10] tracking-widest mb-1">{p}</div>
              <div className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-8">
                {photos.filter(ph => ph.period === p).length} Registros
              </div>
              <button 
                onClick={() => triggerUpload(p)}
                className="w-full bg-[#3d1a10] text-[#e2b007] py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-[#e2b007] hover:text-[#3d1a10] transition-all shadow-xl active:scale-95"
              >
                Enviar Fotos
              </button>
            </div>
          ))}
        </div>
      </div>

      <input 
        type="file" 
        multiple 
        className="hidden" 
        ref={fileInputRef}
        onChange={handleFileUpload} 
        accept="image/*" 
      />

      {uploading && (
        <div className="bg-[#3d1a10] p-10 rounded-[40px] border border-[#e2b007]/30 mb-16 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 h-full bg-[#e2b007]/10 transition-all duration-300" style={{ width: `${progress}%` }}></div>
          <div className="flex justify-between items-center mb-6 relative z-10">
            <div>
              <span className="font-black text-white uppercase tracking-[0.3em] text-xs">
                Processando {uploadTarget}...
              </span>
              <p className="text-white/40 text-[9px] uppercase mt-1">Convertendo para qualidade original</p>
            </div>
            <span className="text-[#e2b007] font-black text-2xl">{progress}%</span>
          </div>
          <div className="w-full bg-white/5 h-2.5 rounded-full overflow-hidden relative z-10">
            <div className="bg-[#e2b007] h-full transition-all duration-300 shadow-[0_0_20px_#e2b007]" style={{ width: `${progress}%` }}></div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-[50px] shadow-2xl border border-gray-50 overflow-hidden">
        <div className="p-10 border-b border-gray-50 flex flex-col md:flex-row justify-between items-center gap-6 bg-gray-50/20">
          <h3 className="font-impact text-[#3d1a10] text-2xl tracking-widest uppercase">Biblioteca Principal</h3>
          <div className="px-6 py-2 bg-[#e2b007]/10 rounded-full text-[9px] text-[#e2b007] font-black uppercase tracking-widest">
            {photos.length} Fotos Registradas
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-400 text-[10px] uppercase tracking-[0.3em] font-black">
              <tr>
                <th className="px-10 py-8">Visualização</th>
                <th className="px-10 py-8">Período / Data</th>
                <th className="px-10 py-8 text-center">Tamanho</th>
                <th className="px-10 py-8 text-center">Status</th>
                <th className="px-10 py-8 text-right">Controle</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {photos.length > 0 ? photos.map(photo => (
                <tr key={photo.id} className="hover:bg-[#fcf9f2] transition-colors group">
                  <td className="px-10 py-6">
                    <img src={photo.url} className="w-24 h-16 object-cover rounded-2xl border-2 border-white shadow-md group-hover:scale-110 transition-transform duration-700" alt="CONJOAAD" />
                  </td>
                  <td className="px-10 py-6">
                    <div className="text-[10px] text-[#e2b007] font-black uppercase tracking-widest mb-1">{photo.period}</div>
                    <div className="text-xs font-black text-[#3d1a10]">{photo.date}</div>
                  </td>
                  <td className="px-10 py-6 text-center text-[10px] font-black text-gray-400">{photo.size}</td>
                  <td className="px-10 py-6 text-center">
                    <button 
                      onClick={() => onToggleStatus(photo.id)}
                      className={`px-6 py-2 rounded-full text-[9px] font-black uppercase tracking-widest border-2 transition-all ${photo.isActive ? 'bg-green-50 text-green-700 border-green-100' : 'bg-red-50 text-red-700 border-red-100'}`}
                    >
                      {photo.isActive ? 'No Ar' : 'Oculta'}
                    </button>
                  </td>
                  <td className="px-10 py-6 text-right">
                    <button 
                        onClick={() => onDeletePhoto(photo.id)}
                        className="w-10 h-10 rounded-xl bg-red-50 text-red-400 hover:bg-red-500 hover:text-white transition-all flex items-center justify-center text-sm shadow-sm"
                    >
                       🗑️
                    </button>
                  </td>
                </tr>
              )) : (
                <tr>
                   <td colSpan={5} className="px-10 py-20 text-center text-gray-300 text-sm uppercase tracking-[0.5em] font-black">
                      Galeria Vazia. Inicie o Upload.
                   </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
