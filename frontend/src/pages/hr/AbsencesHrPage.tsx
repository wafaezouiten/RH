import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, Search, Filter, Plus, Edit2, Trash2, TrendingDown, BarChart2, Download } from 'lucide-react';
import { AbsenceDeclarationForm } from '../../components/forms/AbsenceDeclarationForm';
import api from '../../lib/axios';

export function AbsencesHrPage({ onNavigate, readOnly = false }: { onNavigate?: (item: string) => void, readOnly?: boolean }) {
  const [absences, setAbsences] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [toast, setToast] = useState<{message: string, type: 'success'|'info'} | null>(null);
  
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedMonth, setSelectedMonth] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [editingAbsence, setEditingAbsence] = useState<any>(null);
  const ITEMS_PER_PAGE = 4;

  const fetchData = async () => {
    try {
      const absencesRes = await api.get('/rh/absences');
      const mappedAbsences = absencesRes.data.map((a: any) => ({
        id: a.id,
        employee: { 
          id: a.user?.id,
          name: `${a.user?.prenom || ''} ${a.user?.name || ''}`.trim() || 'Employé', 
          role: a.user?.role?.name || 'Employé', 
          avatar: "https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=100" 
        },
        date: new Date(a.date_debut).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }),
        rawStartDate: a.date_debut,
        rawEndDate: a.date_fin,
        motif: a.motif || 'Non précisé',
        isJustified: a.is_justified,
        documentId: a.document_id,
        document: a.document
      }));
      setAbsences(mappedAbsences);

      const empRes = await api.get('/rh/employees?all=true');
      setEmployees(empRes.data);
    } catch (error) {
      console.error("Error fetching absence data", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const showToast = (message: string, type: 'success'|'info' = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const toggleJustification = async (id: number, currentStatus: boolean) => {
    try {
      await api.put(`/rh/absences/${id}`, { 
         utilisateur_id: absences.find(a => a.id === id)?.employee.id,
         date_debut: absences.find(a => a.id === id)?.rawStartDate,
         date_fin: absences.find(a => a.id === id)?.rawEndDate,
         is_justified: !currentStatus 
      });
      setAbsences(prev => prev.map(a => 
        a.id === id ? { ...a, isJustified: !currentStatus } : a
      ));
      showToast(!currentStatus ? "Absence marquée comme justifiée." : "Absence marquée comme non justifiée.", "success");
    } catch (error) {
      showToast("Erreur lors de la mise à jour.", "info");
    }
  };

  const handleDownload = async (documentId: number, filename: string) => {
    try {
      showToast(`Téléchargement en cours...`, "info");
      const res = await api.get(`/rh/documents/${documentId}/download`, { responseType: 'blob' });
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

  const handleDelete = async (id: number) => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer cette absence ?")) return;
    try {
      await api.delete(`/rh/absences/${id}`);
      setAbsences(prev => prev.filter(a => a.id !== id));
      showToast("Absence supprimée avec succès.", "success");
    } catch (error) {
      showToast("Erreur lors de la suppression.", "info");
    }
  };

  const filteredAbsences = absences.filter(absence => {
    const monthMatch = selectedMonth === 'all' || absence.date.toLowerCase().includes(selectedMonth.toLowerCase());
    const statusMatch = selectedStatus === 'all' || 
                        (selectedStatus === 'Justifiée' && absence.isJustified) || 
                        (selectedStatus === 'Non Justifiée' && !absence.isJustified);
    return monthMatch && statusMatch;
  });

  const totalPages = Math.max(1, Math.ceil(filteredAbsences.length / ITEMS_PER_PAGE));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  
  const currentAbsences = filteredAbsences.slice(
    (safeCurrentPage - 1) * ITEMS_PER_PAGE,
    safeCurrentPage * ITEMS_PER_PAGE
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#f8fafc]">
        <div className="w-8 h-8 border-4 border-[#00236f]/20 border-t-[#00236f] rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 font-sans min-h-screen bg-[#f8fafc]">
      
      {/* Header Area */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-[32px] font-semibold text-[#00236f] tracking-tight leading-tight">
            Gestion des Absences
          </h1>
          <p className="text-[15px] font-medium text-slate-600 mt-2">
            Gérez et validez les absences de vos employés en temps réel.
          </p>
        </div>
        
        {!readOnly && (
          <button 
            onClick={() => {
              setEditingAbsence(null);
              setIsModalOpen(true);
            }}
            className="flex items-center gap-2 bg-[#006f4e] hover:bg-[#005a3f] text-white px-5 py-2.5 rounded-lg font-semibold text-[14px] transition-colors shadow-sm"
          >
            <Plus className="w-5 h-5" />
            Déclarer une absence
          </button>
        )}
      </div>

      {/* Toast Notification */}
      {toast && (
        <div className={`fixed top-6 right-6 px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 z-50 text-[14px] font-semibold animate-in slide-in-from-top-5 fade-in duration-300 ${toast.type === 'success' ? 'bg-[#006f4e] text-white' : 'bg-[#00236f] text-white'}`}>
           <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center">
             <span className="text-[10px]">✓</span>
           </div>
           {toast.message}
        </div>
      )}

      {/* Leave Request Modal via Portal */}
      {isModalOpen && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-[9999] flex items-start justify-center p-4 bg-slate-900/40 backdrop-blur-sm overflow-y-auto py-10">
          <div className="animate-in fade-in zoom-in-95 duration-200 w-full max-w-[540px] relative mt-4 mb-8">
            <AbsenceDeclarationForm 
              employees={employees}
              initialData={editingAbsence ? {
                  employeeId: editingAbsence.employee.id,
                  startDate: editingAbsence.rawStartDate?.split('T')[0] || '',
                  endDate: editingAbsence.rawEndDate?.split('T')[0] || '',
                  motif: editingAbsence.motif,
                  isJustified: editingAbsence.isJustified
              } : undefined}
              onCancel={() => {
                setIsModalOpen(false);
                setEditingAbsence(null);
              }}
              onSubmit={async (formData) => {
                try {
                  const payload = {
                    utilisateur_id: formData.employeeId,
                    date_debut: formData.startDate,
                    date_fin: formData.endDate || formData.startDate,
                    motif: formData.motif,
                    is_justified: formData.isJustified
                  };
                  if (editingAbsence) {
                    await api.put(`/rh/absences/${editingAbsence.id}`, payload);
                    showToast("L'absence a été modifiée avec succès.", "success");
                  } else {
                    await api.post('/rh/absences', payload);
                    showToast("L'absence a été déclarée avec succès.", "success");
                  }
                  fetchData();
                  setIsModalOpen(false);
                  setEditingAbsence(null);
                } catch (error) {
                  showToast("Erreur lors de la déclaration.", "info");
                }
              }}
            />
          </div>
        </div>,
        document.body
      )}

      {/* Filters and Stats Row */}
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Filters Card */}
        <div className="bg-white rounded-2xl p-5 shadow-[0_2px_10px_rgb(0,0,0,0.04)] border border-slate-100 flex-1 flex flex-col sm:flex-row items-end gap-5">
          <div className="flex-1 w-full space-y-2">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              Mois de référence
            </label>
            <div className="relative">
              <select 
                value={selectedMonth}
                onChange={(e) => { setSelectedMonth(e.target.value); setCurrentPage(1); }}
                className="w-full appearance-none bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-[14px] font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#00236f]/20"
              >
                <option value="all">Tous les mois</option>
                <option value="Oct. 2026">Octobre 2026</option>
                <option value="Sept. 2026">Septembre 2026</option>
                <option value="Août 2026">Août 2026</option>
              </select>
              <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            </div>
          </div>
          
          <div className="flex-1 w-full space-y-2">
             <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              Statut de justification
            </label>
            <div className="flex gap-2">
                <div className="relative flex-1">
                <select 
                    value={selectedStatus}
                    onChange={(e) => { setSelectedStatus(e.target.value); setCurrentPage(1); }}
                    className="w-full appearance-none bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-[14px] font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#00236f]/20"
                >
                    <option value="all">Tous les statuts</option>
                    <option value="Justifiée">Justifiée</option>
                    <option value="Non Justifiée">Non Justifiée</option>
                </select>
                <Filter className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                </div>
                <button className="w-12 h-[46px] flex items-center justify-center bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl transition-colors shrink-0">
                    <Search className="w-5 h-5" />
                </button>
            </div>
          </div>
        </div>

        {/* Stats Card */}
        <div className="bg-[#ccfbf1] rounded-2xl p-5 shadow-[0_2px_10px_rgb(0,0,0,0.04)] border border-[#99f6e4] w-full lg:w-[320px] shrink-0 flex items-center justify-between">
            <div className="space-y-1">
                <h3 className="text-[10px] font-bold text-[#006f4e] uppercase tracking-widest">Taux d'absentéisme</h3>
                <div className="text-[32px] font-bold text-[#006f4e] leading-none">2.4%</div>
                <p className="text-[12px] font-medium text-[#006f4e]/80">-0.8% vs mois dernier</p>
            </div>
            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm">
                <TrendingDown className="w-6 h-6 text-[#006f4e]" />
            </div>
        </div>
      </div>

      {/* Main Table Card */}
      <div className="bg-white rounded-2xl shadow-[0_2px_10px_rgb(0,0,0,0.04)] border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
                <thead>
                    <tr className="bg-slate-50/50 border-b border-slate-100">
                        <th className="py-4 px-6 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Employé</th>
                        <th className="py-4 px-6 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Date de l'absence</th>
                        <th className="py-4 px-6 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Motif</th>
                        <th className="py-4 px-6 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Est justifiée</th>
                        <th className="py-4 px-6 text-[11px] font-bold text-slate-400 uppercase tracking-widest text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {currentAbsences.map((absence) => (
                        <tr key={absence.id} className="hover:bg-slate-50/50 transition-colors">
                            <td className="py-4 px-6">
                                <div className="flex items-center gap-3">
                                    <div className="relative">
                                        <img src={absence.employee.avatar} alt={absence.employee.name} className="w-10 h-10 rounded-full object-cover bg-slate-100" />
                                        <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-white rounded-full"></span>
                                    </div>
                                    <div>
                                        <div className="text-[14px] font-bold text-[#00236f]">{absence.employee.name}</div>
                                        <div className="text-[12px] text-slate-500">{absence.employee.role}</div>
                                    </div>
                                </div>
                            </td>
                            <td className="py-4 px-6">
                                <span className="text-[14px] font-semibold text-slate-700">{absence.date}</span>
                            </td>
                            <td className="py-4 px-6">
                                <span className="inline-flex items-center px-2.5 py-1 rounded bg-slate-100 text-slate-600 text-[11px] font-bold uppercase tracking-wider">
                                    {absence.motif}
                                </span>
                            </td>
                            <td className="py-4 px-6">
                                <button 
                                    onClick={() => !readOnly && toggleJustification(absence.id, absence.isJustified)}
                                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-[#00236f]/20 ${absence.isJustified ? 'bg-emerald-600' : 'bg-slate-300'} ${readOnly ? 'opacity-70 cursor-default' : ''}`}
                                    disabled={readOnly}
                                >
                                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition px-0 shadow-sm ${absence.isJustified ? 'translate-x-6' : 'translate-x-1'}`} />
                                </button>
                            </td>
                            <td className="py-4 px-6">
                                <div className="flex items-center justify-end gap-2">
                                    {absence.documentId && (
                                        <button 
                                            onClick={() => handleDownload(absence.documentId, absence.document?.name || 'justificatif.pdf')}
                                            className="p-2 text-[#006f4e] hover:bg-[#ccfbf1] rounded-lg transition-colors flex items-center gap-1"
                                            title="Voir justificatif"
                                        >
                                            <Download className="w-4 h-4" />
                                        </button>
                                    )}
                                    {!readOnly && (
                                      <>
                                        <button 
                                            onClick={() => {
                                                setEditingAbsence(absence);
                                                setIsModalOpen(true);
                                            }}
                                            className="p-2 text-slate-400 hover:text-[#00236f] hover:bg-slate-100 rounded-lg transition-colors"
                                        >
                                            <Edit2 className="w-4 h-4" />
                                        </button>
                                        <button onClick={() => handleDelete(absence.id)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                      </>
                                    )}
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
        
        {/* Pagination */}
        <div className="bg-slate-50/50 p-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="text-[13px] font-medium text-slate-500">
                Affichage de {currentAbsences.length} sur {filteredAbsences.length} absences
            </span>
            <div className="flex items-center gap-1">
                <button 
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={safeCurrentPage === 1}
                    className="px-3 py-1.5 text-[13px] font-semibold text-slate-600 bg-white border border-slate-200 rounded hover:bg-slate-50 transition-colors disabled:opacity-50"
                >
                    Précédent
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                    <button 
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={`px-3 py-1.5 text-[13px] font-semibold rounded transition-colors ${safeCurrentPage === page ? 'text-white bg-[#00236f] shadow-sm' : 'text-slate-600 bg-white hover:bg-slate-50'}`}
                    >
                        {page}
                    </button>
                ))}
                <button 
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={safeCurrentPage === totalPages}
                    className="px-3 py-1.5 text-[13px] font-semibold text-slate-600 bg-white border border-slate-200 rounded hover:bg-slate-50 transition-colors disabled:opacity-50"
                >
                    Suivant
                </button>
            </div>
        </div>
      </div>

      {/* Hero promo card bottom */}
      <div className="bg-gradient-to-br from-[#2f4cb0] to-[#1e3480] bg-[#2f4cb0] rounded-2xl p-8 shadow-lg text-white relative overflow-hidden flex flex-col md:flex-row justify-between items-center z-0">
        {/* Decorative background shape */}
         <div className="absolute top-0 right-0 transform translate-x-1/4 -translate-y-1/4 w-64 h-64 bg-white opacity-5 rounded-full z-[-1]"></div>
         <div className="absolute bottom-0 right-1/4 transform translate-y-1/2 w-48 h-48 bg-white opacity-5 rounded-full z-[-1]"></div>
         
         <div className="relative z-10 max-w-xl">
            <h2 className="text-[24px] font-semibold mb-3">
                Optimisez la gestion de votre planning
            </h2>
            <p className="text-white/80 text-[15px] leading-relaxed mb-6">
                Le module de prévision IA suggère une augmentation de 12% des absences pour le mois prochain. Pensez à vérifier vos ressources disponibles.
            </p>
            <button 
              onClick={() => onNavigate?.("terms")}
              className="bg-[#60f1b2] hover:bg-[#4be6a2] text-[#00236f] px-6 py-2.5 rounded-lg font-bold text-[14px] transition-colors shadow-sm"
            >
                Voir les prévisions
            </button>
         </div>

         <div className="mt-6 md:mt-0 relative z-10 hidden md:block opacity-20">
            <BarChart2 className="w-32 h-32 text-white" />
         </div>
      </div>

    </div>
  );
}
