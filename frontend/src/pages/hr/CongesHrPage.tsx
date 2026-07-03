import React, { useState, useEffect } from 'react';
import { Search, Filter, Check, X as XIcon, Clock } from 'lucide-react';
import api from '../../lib/axios';

export function CongesHrPage({ readOnly = false }: { readOnly?: boolean }) {
  const [conges, setConges] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [toast, setToast] = useState<{message: string, type: 'success'|'info'} | null>(null);
  
  const fetchData = async () => {
    try {
      const congesRes = await api.get('/rh/conges');
      const mappedConges = congesRes.data.map((c: any) => ({
        id: c.id,
        employee: { 
          name: `${c.user?.prenom || ''} ${c.user?.name || ''}`.trim() || 'Employé', 
          role: c.user?.role?.name || 'Employé', 
          avatar: "https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=100" 
        },
        type: c.type_conge?.name || 'Congé',
        dateDebut: new Date(c.date_debut).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }),
        dateFin: new Date(c.date_fin).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }),
        statutId: c.statut_conge_id,
        motif: c.motif,
        validationManager: c.validation_manager || 'en_attente',
        commentaireManager: c.commentaire_manager || ''
      }));
      setConges(mappedConges);
    } catch (error) {
      console.error("Error fetching conges data", error);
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

  const updateStatus = async (id: number, newStatusId: number) => {
    try {
      await api.patch(`/rh/conges/${id}/status`, { statut_conge_id: newStatusId });
      setConges(prev => prev.map(c => c.id === id ? { ...c, statutId: newStatusId } : c));
      showToast(newStatusId === 2 ? "Congé validé." : "Congé refusé.", "success");
    } catch (error) {
      showToast("Erreur lors de la mise à jour.", "info");
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#f8fafc]">
        <div className="w-8 h-8 border-4 border-[#00236f]/20 border-t-[#00236f] rounded-full animate-spin"></div>
      </div>
    );
  }

  const getStatusBadge = (statutId: number) => {
    switch (statutId) {
      case 1: return <span className="inline-flex items-center px-2.5 py-1 rounded bg-[#6e2c001a] text-[#f39461] text-[11px] font-bold uppercase tracking-wider">En attente</span>;
      case 2: return <span className="inline-flex items-center px-2.5 py-1 rounded bg-[#6cf8bb] text-[#00714d] text-[11px] font-bold uppercase tracking-wider">Validée</span>;
      case 3: return <span className="inline-flex items-center px-2.5 py-1 rounded bg-[#ffdad6] text-[#93000a] text-[11px] font-bold uppercase tracking-wider">Refusée</span>;
      case 4: return <span className="inline-flex items-center px-2.5 py-1 rounded bg-[#e0e3e5] text-[#444651] text-[11px] font-bold uppercase tracking-wider">Annulée</span>;
      default: return <span className="inline-flex items-center px-2.5 py-1 rounded bg-slate-100 text-slate-600 text-[11px] font-bold uppercase tracking-wider">Inconnu</span>;
    }
  };

  const getManagerValidationBadge = (status: string) => {
    switch (status) {
      case 'approuve': return <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-[9px] font-extrabold uppercase tracking-wide border border-emerald-200">Pré-approuvé</span>;
      case 'refuse': return <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-red-50 text-red-700 text-[9px] font-extrabold uppercase tracking-wide border border-red-200">Refusé Mgr</span>;
      case 'en_attente':
      default: return <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-50 text-slate-500 text-[9px] font-extrabold uppercase tracking-wide border border-slate-200">Attente Mgr</span>;
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 font-sans min-h-screen bg-[#f8fafc]">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-[32px] font-semibold text-[#00236f] tracking-tight leading-tight">
            Gestion des Congés
          </h1>
          <p className="text-[15px] font-medium text-slate-600 mt-2">
            Gérez et validez les demandes de congés de vos employés en temps réel.
          </p>
        </div>
      </div>

      {toast && (
        <div className={`fixed top-6 right-6 px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 z-50 text-[14px] font-semibold animate-in slide-in-from-top-5 fade-in duration-300 ${toast.type === 'success' ? 'bg-[#006f4e] text-white' : 'bg-[#00236f] text-white'}`}>
           {toast.message}
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-[0_2px_10px_rgb(0,0,0,0.04)] border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
                <thead>
                    <tr className="bg-slate-50/50 border-b border-slate-100">
                        <th className="py-4 px-6 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Employé</th>
                        <th className="py-4 px-6 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Type</th>
                        <th className="py-4 px-6 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Période</th>
                        <th className="py-4 px-6 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Motif</th>
                        <th className="py-4 px-6 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Statut</th>
                        {!readOnly && <th className="py-4 px-6 text-[11px] font-bold text-slate-400 uppercase tracking-widest text-right">Actions</th>}
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {conges.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-12 text-center text-slate-500 font-medium">Aucun congé trouvé.</td>
                      </tr>
                    ) : conges.map((c) => (
                        <tr key={c.id} className="hover:bg-slate-50/50 transition-colors">
                            <td className="py-4 px-6">
                                <div className="flex items-center gap-3">
                                    <div className="relative">
                                        <img src={c.employee.avatar} alt={c.employee.name} className="w-10 h-10 rounded-full object-cover bg-slate-100" />
                                    </div>
                                    <div>
                                        <div className="text-[14px] font-bold text-[#00236f]">{c.employee.name}</div>
                                        <div className="text-[12px] text-slate-500">{c.employee.role}</div>
                                    </div>
                                </div>
                            </td>
                            <td className="py-4 px-6">
                                <span className="text-[14px] font-semibold text-slate-700">{c.type}</span>
                            </td>
                            <td className="py-4 px-6">
                                <span className="text-[14px] font-semibold text-slate-700">{c.dateDebut} au {c.dateFin}</span>
                            </td>
                            <td className="py-4 px-6">
                                <span className="text-[13px] text-slate-500 max-w-[200px] truncate block">{c.motif}</span>
                            </td>
                            <td className="py-4 px-6">
                                <div className="flex flex-col gap-1 items-start">
                                    <div>{getStatusBadge(c.statutId)}</div>
                                    <div>{getManagerValidationBadge(c.validationManager)}</div>
                                    {c.commentaireManager && (
                                      <span className="text-[10px] text-slate-500 italic max-w-[150px] truncate block" title={c.commentaireManager}>
                                        Mgr: {c.commentaireManager}
                                      </span>
                                    )}
                                </div>
                            </td>
                            {!readOnly && (
                              <td className="py-4 px-6">
                                  {c.statutId === 1 && (
                                    <div className="flex items-center justify-end gap-2">
                                        <button 
                                            onClick={() => updateStatus(c.id, 2)}
                                            className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                                            title="Valider"
                                        >
                                            <Check className="w-5 h-5" />
                                        </button>
                                        <button 
                                            onClick={() => updateStatus(c.id, 3)}
                                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                            title="Refuser"
                                        >
                                            <XIcon className="w-5 h-5" />
                                        </button>
                                    </div>
                                  )}
                              </td>
                            )}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
      </div>
    </div>
  );
}
