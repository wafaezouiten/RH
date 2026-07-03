import React, { useState, useEffect } from 'react';
import api from '../../lib/axios';
import { 
  Plus, 
  Briefcase, 
  Banknote, 
  BadgeCheck, 
  FileText,
  Eye,
  Download,
  History,
  Filter,
  MoreVertical,
  Info,
  ShieldCheck,
  HelpCircle,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { createPortal } from 'react-dom';
import { AttestationRequestForm } from '../../components/forms/AttestationRequestForm';

const formatFrenchDate = (dateString: string) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });
};

const getIconType = (type: string) => {
  const t = type?.toLowerCase() || '';
  if (t.includes('salaire')) return 'salary';
  if (t.includes('employeur')) return 'employer';
  return 'briefcase';
};

const ROWS_PER_PAGE = 4;

// Mappings for icons and styling arrays
const getIconDisplay = (iconType: string) => {
  switch (iconType) {
    case 'briefcase':
      return <div className="w-10 h-10 rounded-lg bg-[#fff0e6] text-[#c2410c] flex items-center justify-center shrink-0"><Briefcase className="w-5 h-5" /></div>;
    case 'salary':
      return <div className="w-10 h-10 rounded-lg bg-[#ecfdf5] text-[#059669] flex items-center justify-center shrink-0"><Banknote className="w-5 h-5" /></div>;
    case 'employer':
      return <div className="w-10 h-10 rounded-lg bg-[#f1f5f9] text-[#64748b] flex items-center justify-center shrink-0"><BadgeCheck className="w-5 h-5" /></div>;
    case 'address':
      return <div className="w-10 h-10 rounded-lg bg-[#dcfce7] text-[#16a34a] flex items-center justify-center shrink-0"><FileText className="w-5 h-5" /></div>;
    default:
      return <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center shrink-0"><FileText className="w-5 h-5 text-slate-500" /></div>;
  }
};

const getStatusBadge = (status: string) => {
  const s = status?.toUpperCase() || '';
  switch (s) {
    case 'EN ATTENTE':
      return <span className="px-3 py-1 bg-[#78350f] text-white text-[9px] font-bold rounded-full tracking-wider uppercase">En Attente</span>;
    case 'PRÊTE':
    case 'PRETE':
      return <span className="px-3 py-1 bg-[#6ee7b7] text-[#065f46] text-[9px] font-bold rounded-full tracking-wider uppercase">Prête</span>;
    case 'LIVRÉE':
    case 'LIVREE':
      return <span className="px-3 py-1 bg-[#e2e8f0] text-[#475569] text-[9px] font-bold rounded-full tracking-wider uppercase">Livrée</span>;
    default:
      return <span className="px-3 py-1 bg-slate-100 text-slate-700 text-[9px] font-bold rounded-full tracking-wider uppercase">{s}</span>;
  }
};

export function AttestationsPage() {
  const [data, setData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [toast, setToast] = useState<{message: string, type: 'success'|'info'} | null>(null);

  const fetchAttestations = async () => {
    try {
      const response = await api.get('/employee/attestations');
      const mapped = response.data.my_attestations.map((att: any) => ({
        id: att.id,
        type: att.type,
        iconType: getIconType(att.type),
        date: formatFrenchDate(att.created_at),
        status: att.statut,
        document_id: att.document_id,
        filename: att.document ? att.document.name : `${att.type}.pdf`
      }));
      setData(mapped);
    } catch (err) {
      console.error("Erreur fetch attestations", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAttestations();
  }, []);

  const showToast = (message: string, type: 'success'|'info' = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleDownload = async (documentId: number, filename: string) => {
    if (!documentId) {
      showToast("Le document n'est pas encore disponible.", "error");
      return;
    }
    
    try {
      showToast(`Téléchargement de ${filename}...`, "info");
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

  const renderActionDisplay = (item: any) => {
    const s = item.status?.toUpperCase();
    const name = item.type.toLowerCase();
    if (s === 'EN ATTENTE') {
      return (
        <button onClick={() => showToast(`Consultation des détails de l'${name} #${item.id}...`)} className="p-2 text-slate-500 hover:text-slate-900 transition-colors">
          <Eye className="w-5 h-5" />
        </button>
      );
    } else if (s === 'PRÊTE' || s === 'PRETE' || s === 'LIVRÉE' || s === 'LIVREE' || s === 'LIVRÉ' || s === 'LIVRE') {
      return (
        <button onClick={() => handleDownload(item.document_id, item.filename)} className="flex items-center gap-2 px-4 py-2 bg-[#059669] hover:bg-[#047857] text-white text-[12px] font-semibold rounded-lg transition-colors shadow-sm">
          <Download className="w-[14px] h-[14px] mb-0.5" />
          Télécharger
        </button>
      );
    }
  };

  const totalPages = Math.max(1, Math.ceil(data.length / ROWS_PER_PAGE));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const paginatedRows = data.slice(
    (safeCurrentPage - 1) * ROWS_PER_PAGE,
    safeCurrentPage * ROWS_PER_PAGE
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-[#1e3a8a]/20 border-t-[#1e3a8a] rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-[1400px] mx-auto space-y-8 font-sans">
      
      {/* Toast Notification */}
      {toast && (
        <div className={`fixed bottom-6 right-6 px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 z-50 text-[14px] font-semibold animate-in slide-in-from-bottom-5 fade-in duration-300 ${toast.type === 'success' ? 'bg-emerald-600 text-white' : 'bg-[#1e3a8a] text-white'}`}>
           <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center">
             <span className="text-[10px]">✓</span>
           </div>
           {toast.message}
        </div>
      )}

      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-medium text-[#1e293b] tracking-tight">
            Mes Attestations
          </h1>
          <p className="text-[14px] font-medium text-slate-500 mt-1">
            Gérez et téléchargez vos documents administratifs en un clic.
          </p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-[#1e3a8a] shadow-md hover:bg-[#1e3a8a]/90 text-white px-5 py-3 rounded-lg flex items-center gap-2 text-[14px] font-semibold transition-colors self-start md:self-auto"
        >
          <Plus className="w-[18px] h-[18px]" />
          Demander une attestation
        </button>
      </div>

      {/* Main Table Card */}
      <div className="bg-white rounded-2xl shadow-[0_2px_10px_rgb(0,0,0,0.04)] border border-slate-100 overflow-hidden">
        {/* Card Header */}
        <div className="p-6 md:px-8 md:py-6 flex items-center justify-between border-b border-slate-100">
          <h2 className="text-[17px] font-bold text-[#1e3a8a]">Historique des demandes</h2>
        </div>

        {/* Table Container */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="px-8 py-5 text-[11px] font-bold text-slate-500 tracking-widest uppercase w-[40%]">Type d'attestation</th>
                <th className="px-8 py-5 text-[11px] font-bold text-slate-500 tracking-widest uppercase w-[25%]">Date de la demande</th>
                <th className="px-8 py-5 text-[11px] font-bold text-slate-500 tracking-widest uppercase w-[15%]">Statut</th>
                <th className="px-8 py-5 text-[11px] font-bold text-slate-500 tracking-widest uppercase text-right w-[20%]">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedRows.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-4">
                      {getIconDisplay(item.iconType)}
                      <span className="text-[14px] font-bold text-slate-800">{item.type}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5 text-[14px] font-medium text-slate-600">{item.date}</td>
                  <td className="px-8 py-5">
                    {getStatusBadge(item.status)}
                  </td>
                  <td className="px-8 py-5">
                     <div className="flex justify-end items-center">
                        {renderActionDisplay(item)}
                     </div>
                  </td>
                </tr>
              ))}
              {paginatedRows.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-8 py-12 text-center text-slate-400 text-sm">
                    Aucune attestation demandée
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Section */}
        <div className="px-8 py-5 border-t border-slate-100 bg-[#f8fafc] flex items-center justify-between">
          <span className="text-[12px] font-medium text-slate-500">
            Affichage de {paginatedRows.length} sur {data.length} demandes
          </span>
          <div className="flex items-center gap-2">
            <button
              className="h-9 w-9 p-0 rounded-lg border border-solid border-[#c5c5d34c] flex items-center justify-center bg-white hover:bg-slate-50 disabled:opacity-50"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={safeCurrentPage === 1}
            >
              <ChevronLeft className="w-4 h-4 text-[#1e3a8a]" />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                className={`h-9 w-9 p-0 rounded-lg flex items-center justify-center font-bold text-xs ${
                  safeCurrentPage === page
                    ? "bg-[#1e3a8a] text-white shadow-sm border-0"
                    : "bg-transparent text-[#1e3a8a] border border-solid border-[#c5c5d34c] hover:bg-slate-50"
                }`}
                onClick={() => setCurrentPage(page)}
              >
                {page}
              </button>
            ))}
            <button
              className="h-9 w-9 p-0 rounded-lg border border-solid border-[#c5c5d34c] flex items-center justify-center bg-white hover:bg-slate-50 disabled:opacity-50"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={safeCurrentPage === totalPages}
            >
              <ChevronRight className="w-4 h-4 text-[#1e3a8a]" />
            </button>
          </div>
        </div>
      </div>

      {/* Info Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
        
        {/* Info Card 1 */}
        <div className="bg-[#f8fafc] rounded-2xl p-6 shadow-sm border border-slate-100/60 transition-transform hover:-translate-y-1 duration-300">
          <Info className="w-5 h-5 text-[#1e3a8a] mb-5" />
          <h3 className="text-[14px] font-bold text-slate-800 mb-2.5">Délais de traitement</h3>
          <p className="text-[13px] text-slate-500 leading-relaxed font-medium">
            Les demandes standard sont traitées sous 48h ouvrées par notre équipe administrative.
          </p>
        </div>

        {/* Info Card 2 */}
        <div className="bg-[#f8fafc] rounded-2xl p-6 shadow-sm border border-slate-100/60 transition-transform hover:-translate-y-1 duration-300">
          <ShieldCheck className="w-5 h-5 text-[#1e3a8a] mb-5" />
          <h3 className="text-[14px] font-bold text-slate-800 mb-2.5">Signature Électronique</h3>
          <p className="text-[13px] text-slate-500 leading-relaxed font-medium">
            Toutes nos attestations sont certifiées avec une signature électronique légalement contraignante.
          </p>
        </div>

        {/* Info Card 3 */}
        <div className="bg-[#f8fafc] rounded-2xl p-6 shadow-sm border border-slate-100/60 transition-transform hover:-translate-y-1 duration-300">
          <HelpCircle className="w-5 h-5 text-[#1e3a8a] mb-5" />
          <h3 className="text-[14px] font-bold text-slate-800 mb-2.5">Besoin d'aide ?</h3>
          <p className="text-[13px] text-slate-500 leading-relaxed font-medium">
            Contactez le support RH via le chat interne pour toute demande spécifique ou urgente.
          </p>
        </div>

      </div>

      {/* Modal via Portal */}
      {isModalOpen && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-[9999] flex items-start justify-center p-4 bg-slate-900/40 backdrop-blur-sm overflow-y-auto py-10">
          <div className="animate-in fade-in zoom-in-95 duration-200 w-full max-w-4xl relative mt-4 mb-8 flex justify-center">
            <AttestationRequestForm 
              onCancel={() => setIsModalOpen(false)}
              onSubmit={async (formData: any) => {
                try {
                  await api.post('/employee/attestation', {
                    type: formData.type || "Attestation de travail"
                  });
                  showToast("Votre demande d'attestation a été soumise avec succès !", "success");
                  setIsModalOpen(false);
                  fetchAttestations();
                } catch (err) {
                  showToast("Erreur lors de la soumission.", "info");
                }
              }}
            />
          </div>
       </div>,
       document.body
      )}
    </div>
  );
}

