import React, { useState, useEffect, useRef } from 'react';
import { FileText, Upload, AlertCircle, CheckCircle, Download } from 'lucide-react';
import api from '../../lib/axios';

export function MesAbsencesPage() {
  const [absences, setAbsences] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [toast, setToast] = useState<{message: string, type: 'success'|'info'|'error'} | null>(null);
  
  const [justifyingId, setJustifyingId] = useState<number | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchData = async () => {
    try {
      const res = await api.get('/employee/absences');
      const mapped = res.data.absences.map((a: any) => ({
        id: a.id,
        dateDebut: new Date(a.date_debut).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }),
        dateFin: new Date(a.date_fin).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }),
        motif: a.motif || 'Non précisé',
        isJustified: a.is_justified,
        documentId: a.document_id,
        document: a.document
      }));
      setAbsences(mapped);
    } catch (err) {
      console.error("Erreur fetch absences", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const showToast = (message: string, type: 'success'|'info'|'error' = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleUploadJustification = async () => {
    if (!selectedFile || !justifyingId) return;
    
    try {
      // 1. Upload document
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('name', `Justificatif Absence #${justifyingId}`);
      
      const uploadRes = await api.post('/employee/documents', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      const docId = uploadRes.data.document.id;
      
      // 2. Link to absence
      await api.post(`/employee/absences/${justifyingId}/justify`, { document_id: docId });
      
      showToast('Justificatif envoyé avec succès', 'success');
      setJustifyingId(null);
      setSelectedFile(null);
      fetchData();
    } catch (error) {
      console.error("Upload error", error);
      showToast("Erreur lors de l'envoi du justificatif", "error");
    }
  };

  const handleDownload = async (documentId: number, filename: string) => {
    try {
      showToast(`Téléchargement en cours...`, "info");
      const res = await api.get(`/employee/documents/${documentId}/download`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error("Erreur téléchargement", error);
      showToast("Erreur lors du téléchargement.", "error");
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-[#1e3a8a]/20 border-t-[#1e3a8a] rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 font-sans pb-24 lg:pb-8">
      {toast && (
        <div className={`fixed top-6 right-6 px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 z-50 text-[14px] font-semibold animate-in slide-in-from-top-5 fade-in duration-300 ${
          toast.type === 'success' ? 'bg-[#059669] text-white' : 
          toast.type === 'error' ? 'bg-red-600 text-white' : 'bg-[#1e3a8a] text-white'
        }`}>
          {toast.message}
        </div>
      )}

      <div>
        <h1 className="text-[28px] font-bold text-[#1e3a8a] tracking-tight">Mes Absences</h1>
        <p className="text-[15px] font-medium text-slate-500 mt-2">
          Consultez votre historique d'absences et uploadez vos justificatifs.
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow-[0_2px_10px_rgb(0,0,0,0.04)] border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50">
                <th className="px-8 py-5 text-[11px] font-bold text-slate-500 tracking-widest uppercase">Période</th>
                <th className="px-8 py-5 text-[11px] font-bold text-slate-500 tracking-widest uppercase">Motif initial</th>
                <th className="px-8 py-5 text-[11px] font-bold text-slate-500 tracking-widest uppercase">Statut</th>
                <th className="px-8 py-5 text-[11px] font-bold text-slate-500 tracking-widest uppercase text-right">Justificatif</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {absences.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-8 py-5 text-[14px] font-semibold text-slate-800">
                    {item.dateDebut} {item.dateDebut !== item.dateFin && `au ${item.dateFin}`}
                  </td>
                  <td className="px-8 py-5 text-[14px] font-medium text-slate-600">
                    {item.motif}
                  </td>
                  <td className="px-8 py-5">
                    {item.isJustified ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#6cf8bb] text-[#00714d] text-[11px] font-bold uppercase tracking-wider">
                        <CheckCircle className="w-3.5 h-3.5" /> Justifiée
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#ffdad6] text-[#93000a] text-[11px] font-bold uppercase tracking-wider">
                        <AlertCircle className="w-3.5 h-3.5" /> Non justifiée
                      </span>
                    )}
                  </td>
                  <td className="px-8 py-5">
                     <div className="flex justify-end items-center gap-2">
                        {item.documentId && (
                           <button 
                             onClick={() => handleDownload(item.documentId, item.document?.name || 'justificatif.pdf')}
                             className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-[#1e3a8a] text-[12px] font-semibold rounded-lg transition-colors"
                           >
                             <Download className="w-[14px] h-[14px]" />
                             Voir document
                           </button>
                        )}
                        {!item.isJustified && !item.documentId && (
                           justifyingId === item.id ? (
                             <div className="flex items-center gap-2">
                               <input 
                                 type="file" 
                                 ref={fileInputRef}
                                 className="hidden" 
                                 onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                                 accept=".pdf,.jpg,.jpeg,.png"
                               />
                               <button 
                                 onClick={() => fileInputRef.current?.click()}
                                 className="text-[12px] font-medium text-slate-500 border border-slate-200 px-3 py-1.5 rounded bg-white hover:bg-slate-50 truncate max-w-[150px]"
                               >
                                 {selectedFile ? selectedFile.name : 'Choisir fichier...'}
                               </button>
                               {selectedFile && (
                                 <button 
                                   onClick={handleUploadJustification}
                                   className="bg-[#1e3a8a] hover:bg-[#152960] text-white px-3 py-1.5 rounded text-[12px] font-semibold transition-colors"
                                 >
                                   Envoyer
                                 </button>
                               )}
                               <button 
                                 onClick={() => { setJustifyingId(null); setSelectedFile(null); }}
                                 className="text-slate-400 hover:text-red-500 px-2"
                               >
                                 ✕
                               </button>
                             </div>
                           ) : (
                             <button 
                               onClick={() => setJustifyingId(item.id)}
                               className="flex items-center gap-2 px-4 py-1.5 bg-[#1e3a8a] hover:bg-[#152960] text-white text-[12px] font-semibold rounded-lg transition-colors shadow-sm"
                             >
                               <Upload className="w-[14px] h-[14px]" />
                               Justifier
                             </button>
                           )
                        )}
                        {!item.isJustified && item.documentId && (
                           <span className="text-[11px] font-semibold text-amber-600 bg-amber-50 px-2.5 py-1 rounded border border-amber-100">
                             En attente RH
                           </span>
                        )}
                     </div>
                  </td>
                </tr>
              ))}
              {absences.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-8 py-12 text-center text-slate-400 text-sm">
                    Aucune absence enregistrée
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
