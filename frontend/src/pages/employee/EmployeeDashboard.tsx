import React, { useState, useEffect } from "react";
import api from "../../lib/axios";
import { createPortal } from "react-dom";
import { 
  Plus, 
  TrendingUp, 
  Umbrella, 
  CalendarDays, 
  FileText, 
  Receipt,
  Filter,
  Download,
  MoreHorizontal
} from "lucide-react";
import { LeaveRequestForm } from "../../components/forms/LeaveRequestForm";

const formatFrenchDate = (dateString: string) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });
};

const formatShortDate = (dateString: string) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
};

const calculateDuration = (start: string, end: string) => {
  const d1 = new Date(start);
  const d2 = new Date(end);
  const diffTime = Math.abs(d2.getTime() - d1.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1; 
  return `${diffDays} Jour${diffDays > 1 ? 's' : ''}`;
};


const getStatusBadge = (status: string) => {
  switch (status) {
    case "VALIDÉE":
      return <span className="px-3 py-1 bg-green-100 text-green-700 text-[10px] font-bold rounded-full tracking-wider uppercase">Validée</span>;
    case "REFUSÉE":
      return <span className="px-3 py-1 bg-red-100 text-red-700 text-[10px] font-bold rounded-full tracking-wider uppercase">Refusée</span>;
    case "ANNULÉE":
      return <span className="px-3 py-1 bg-slate-100 text-slate-600 text-[10px] font-bold rounded-full tracking-wider uppercase">Annulée</span>;
    case "EN ATTENTE":
      return <span className="px-3 py-1 bg-orange-100 text-orange-700 text-[10px] font-bold rounded-full tracking-wider uppercase">En Attente</span>;
    default:
      return <span className="px-3 py-1 bg-slate-100 text-slate-700 text-[10px] font-bold rounded-full tracking-wider uppercase">{status}</span>;
  }
};

export function EmployeeDashboard() {
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);
  const [toast, setToast] = useState<{message: string, type: 'success'|'info'} | null>(null);
  const [sortDesc, setSortDesc] = useState(true);
  const [showAll, setShowAll] = useState(false);

  const fetchDashboardData = async () => {
    try {
      const response = await api.get('/employee/dashboard');
      const apiData = response.data;
      
      const leaveHistory = apiData.my_conges.map((conge: any) => ({
        id: conge.id,
        startDate: formatFrenchDate(conge.date_debut),
        endDate: formatFrenchDate(conge.date_fin),
        type: conge.type_conge?.name || "Autre",
        duration: calculateDuration(conge.date_debut, conge.date_fin),
        status: conge.statut_conge?.libelle?.toUpperCase() || "INCONNU"
      }));

      const lastConge = apiData.my_conges[0];
      const lastRequest = lastConge ? {
        title: lastConge.type_conge?.name || "Congé",
        status: lastConge.statut_conge?.libelle?.toUpperCase() || "INCONNU",
        requestDate: formatShortDate(lastConge.created_at),
        dateRange: `${formatShortDate(lastConge.date_debut)} — ${formatShortDate(lastConge.date_fin)} (${calculateDuration(lastConge.date_debut, lastConge.date_fin)})`
      } : null;

      setData({
        user: {
          firstName: apiData.user?.prenom || apiData.user?.name || "Employé",
          greetingText: "Voici un aperçu de vos congés et documents récents pour ce mois-ci."
        },
        leaveBalance: {
          daysRemaining: apiData.balances?.payes !== undefined ? apiData.balances.payes : 18,
          accruedThisMonth: 2.5
        },
        lastRequest,
        leaveHistory,
        leaveTypes: apiData.leave_types, // Store for the modal if needed
        documents: apiData.my_documents
      });
    } catch (error) {
      console.error("Failed to fetch dashboard data", error);
      showToast("Erreur lors du chargement des données.", "info");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const showToast = (message: string, type: 'success'|'info' = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleDownload = async (docName: string) => {
    if (!data || !data.documents) {
      showToast("Aucun document disponible.", "info");
      return;
    }

    let matchingDoc = null;
    if (docName === "Certificat de Travail") {
      matchingDoc = data.documents.find((d: any) => {
        const nameLower = d.name.toLowerCase();
        const typeNameLower = d.type_document?.name?.toLowerCase() || '';
        return nameLower.includes("certificat") || 
               nameLower.includes("attestation de travail") || 
               nameLower.includes("atesttation") ||
               typeNameLower.includes("attestation") ||
               typeNameLower.includes("contrat");
      });
    } else if (docName.includes("Fiche de Paie")) {
      matchingDoc = data.documents.find((d: any) => {
        const nameLower = d.name.toLowerCase();
        const typeNameLower = d.type_document?.name?.toLowerCase() || '';
        return nameLower.includes("paie") || 
               nameLower.includes("bulletin") || 
               nameLower.includes("salaire") ||
               typeNameLower.includes("paie") ||
               typeNameLower.includes("salaire");
      });
    }

    if (!matchingDoc) {
      showToast(`Aucun document trouvé pour "${docName}" dans vos dossiers.`, "info");
      return;
    }

    try {
      showToast(`Téléchargement de ${matchingDoc.name}...`, "success");
      const res = await api.get(`/employee/documents/${matchingDoc.id}/download`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      const extension = matchingDoc.file_path.split('.').pop() || 'pdf';
      link.setAttribute('download', `${matchingDoc.name}.${extension}`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error("Erreur téléchargement", error);
      showToast("Erreur lors du téléchargement.", "info");
    }
  };

  const handleFilter = () => {
    setSortDesc(!sortDesc);
    showToast("Tri de l'historique modifié.");
  };

  const handleExportHistory = () => {
    showToast("Exportation de votre historique en cours...", 'success');
  };

  const handleRowAction = (id: number) => {
    showToast(`Détails de la demande #${id} ouverts dans un nouvel onglet.`);
  };

  const handleViewAll = () => {
    setShowAll(!showAll);
  };

  // derived data for history
  let currentHistory = data?.leaveHistory ? [...data.leaveHistory] : [];
  if (!sortDesc) currentHistory.reverse();
  const displayedHistory = showAll ? currentHistory : currentHistory.slice(0, 4);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-[#00236f]/20 border-t-[#00236f] rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] text-slate-500 font-medium">
        Erreur lors du chargement des données. Veuillez réessayer.
      </div>
    );
  }

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 font-sans">
      
      {/* Toast Notification */}
      {toast && (
        <div className={`fixed bottom-6 right-6 px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 z-50 text-[14px] font-semibold animate-in slide-in-from-bottom-5 fade-in duration-300 ${toast.type === 'success' ? 'bg-emerald-600 text-white' : 'bg-[#00236f] text-white'}`}>
           <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center">
             <span className="text-[10px]">✓</span>
           </div>
           {toast.message}
        </div>
      )}

      {/* Leave Request Modal */}
      {isLeaveModalOpen && (
        <div className="fixed inset-0 z-[9999] flex items-start justify-center p-4 bg-slate-900/40 backdrop-blur-sm overflow-y-auto py-10">
          <div className="animate-in fade-in zoom-in-95 duration-200 w-full max-w-4xl relative mt-4 mb-8 flex justify-center">
            <LeaveRequestForm 
              leaveTypes={data.leaveTypes}
              onCancel={() => setIsLeaveModalOpen(false)}
              onSubmit={async (formData) => {
                try {
                  // Find type ID from name
                  const typeObj = data.leaveTypes.find((t: any) => t.name === formData.type);
                  const typeId = typeObj ? typeObj.id : 1; // fallback to 1

                  await api.post('/employee/conges', {
                    date_debut: formData.startDate,
                    date_fin: formData.endDate,
                    type_conge_id: typeId,
                    motif: formData.comment || 'Demande via espace employé'
                  });

                  showToast("Votre demande de congé a été soumise avec succès !", "success");
                  setIsLeaveModalOpen(false);
                  fetchDashboardData(); // Refresh the list
                } catch (err) {
                  showToast("Erreur lors de la soumission de la demande.", "info");
                }
              }}
            />
          </div>
        </div>
      )}

      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-[#00236f] tracking-tight">
            Bonjour, {data.user.firstName}
          </h1>
          <p className="text-[15px] font-medium text-slate-500 mt-2 max-w-md">
            {data.user.greetingText}
          </p>
        </div>
        <button 
          onClick={() => setIsLeaveModalOpen(true)}
          className="bg-[#00236f] hover:bg-[#00174a] text-white px-5 py-3 rounded-lg flex items-center gap-2 font-medium transition-colors shadow-sm self-start md:self-auto"
        >
          <Plus className="w-5 h-5" />
          Nouvelle Demande
        </button>
      </div>

      {/* Cards Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Solde de Congés Card */}
        <div className="bg-white rounded-2xl p-6 shadow-[0_2px_10px_rgb(0,0,0,0.04)] border border-slate-100 relative overflow-hidden flex flex-col justify-between h-[200px]">
          <div className="absolute right-[-10px] top-4 opacity-[0.03]">
            <Umbrella className="w-32 h-32" />
          </div>
          <div>
            <h3 className="text-[11px] font-bold text-slate-500 tracking-widest uppercase">Solde de Congés</h3>
            <div className="mt-4 flex items-baseline gap-3">
              <span className="text-[56px] leading-[1] font-light text-[#00236f]">{data.leaveBalance.daysRemaining}</span>
              <span className="text-sm font-medium text-slate-600">Jours Restants</span>
            </div>
          </div>
          <div className="flex items-center gap-2 text-emerald-600 bg-emerald-50 w-fit px-3 py-1.5 rounded-md mt-4">
            <TrendingUp className="w-4 h-4" />
            <span className="text-[13px] font-semibold">+{data.leaveBalance.accruedThisMonth} jours cumulés ce mois</span>
          </div>
        </div>

        {/* Dernière Demande Card */}
        <div className="bg-white rounded-2xl p-6 shadow-[0_2px_10px_rgb(0,0,0,0.04)] border border-slate-100 flex flex-col justify-between h-[200px]">
          <div>
            <h3 className="text-[11px] font-bold text-slate-500 tracking-widest uppercase">Dernière Demande</h3>
            <div className="mt-5 flex items-start justify-between">
              <div>
                <h4 className="text-lg font-bold text-[#00236f]">{data.lastRequest ? data.lastRequest.title : "Aucune Demande"}</h4>
                <p className="text-[13px] text-slate-500 font-medium mt-1">
                  {data.lastRequest ? `Demande du ${data.lastRequest.requestDate}` : "Faites votre première demande"}
                </p>
              </div>
              {data.lastRequest && getStatusBadge(data.lastRequest.status)}
            </div>
          </div>
          <div className="bg-slate-50 rounded-lg p-3.5 flex items-center gap-3 text-slate-700 border border-slate-100 mt-4">
            <CalendarDays className="w-5 h-5 text-slate-500" />
            <span className="text-[14px] font-medium">{data.lastRequest ? data.lastRequest.dateRange : "-"}</span>
          </div>
        </div>

        {/* Attestations Rapides Card */}
        <div className="bg-[#143265] rounded-2xl p-6 shadow-lg flex flex-col justify-between h-[200px] text-white">
          <h3 className="text-[11px] font-bold text-blue-200 tracking-widest uppercase">Attestations Rapides</h3>
          
          <div className="flex gap-4 mt-6">
            <button 
              onClick={() => handleDownload("Certificat de Travail")}
              className="flex-1 bg-white/10 hover:bg-white/20 transition-colors rounded-xl p-4 flex flex-col items-start gap-3 border border-white/10"
            >
              <FileText className="w-6 h-6 text-blue-100" />
              <span className="text-[13px] font-semibold text-left leading-tight">Certificat de<br/>Travail</span>
            </button>
            <button 
              onClick={() => handleDownload("Fiche de Paie de ce mois")}
              className="flex-1 bg-white/10 hover:bg-white/20 transition-colors rounded-xl p-4 flex flex-col items-start gap-3 border border-white/10"
            >
              <Receipt className="w-6 h-6 text-blue-100" />
              <span className="text-[13px] font-semibold text-left leading-tight">Fiche de Paie<br/>(Mai)</span>
            </button>
          </div>
        </div>

      </div>

      {/* Historique des congés Table */}
      <div className="bg-white rounded-2xl shadow-[0_2px_10px_rgb(0,0,0,0.04)] border border-slate-100 overflow-hidden">
        <div className="p-6 md:p-8 flex items-center justify-between border-b border-slate-50">
          <h2 className="text-xl font-bold text-[#00236f]">Historique des congés</h2>
          <div className="flex items-center gap-3">
            <button onClick={handleFilter} className="p-2 text-slate-400 hover:text-[#00236f] hover:bg-slate-50 rounded-lg transition-colors">
              <Filter className="w-5 h-5" />
            </button>
            <button onClick={handleExportHistory} className="p-2 text-slate-400 hover:text-[#00236f] hover:bg-slate-50 rounded-lg transition-colors">
              <Download className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="px-8 py-4 text-[11px] font-bold text-slate-400 tracking-widest uppercase w-1/6">Date de début</th>
                <th className="px-8 py-4 text-[11px] font-bold text-slate-400 tracking-widest uppercase w-1/6">Date de fin</th>
                <th className="px-8 py-4 text-[11px] font-bold text-slate-400 tracking-widest uppercase w-1/4">Type</th>
                <th className="px-8 py-4 text-[11px] font-bold text-slate-400 tracking-widest uppercase w-1/6">Durée</th>
                <th className="px-8 py-4 text-[11px] font-bold text-slate-400 tracking-widest uppercase w-1/6">Statut</th>
                <th className="px-8 py-4 text-[11px] font-bold text-slate-400 tracking-widest uppercase text-center w-24">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {displayedHistory.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-8 py-5 text-[14px] font-semibold text-[#00236f] whitespace-nowrap">{item.startDate}</td>
                  <td className="px-8 py-5 text-[14px] font-medium text-slate-600 whitespace-nowrap">{item.endDate}</td>
                  <td className="px-8 py-5">
                    <span className="bg-slate-100 text-slate-700 px-3 py-1.5 rounded-md text-[13px] font-semibold">
                      {item.type}
                    </span>
                  </td>
                  <td className="px-8 py-5 text-[14px] font-medium text-slate-600 whitespace-nowrap">{item.duration}</td>
                  <td className="px-8 py-5 whitespace-nowrap">
                    {getStatusBadge(item.status)}
                  </td>
                  <td className="px-8 py-5 text-center">
                    <button 
                      onClick={() => handleRowAction(item.id)}
                      className="text-slate-300 hover:text-[#00236f] transition-colors p-1"
                    >
                      <MoreHorizontal className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        <div className="p-4 flex justify-center border-t border-slate-50">
          <button 
            onClick={handleViewAll}
            className="text-[13px] font-bold text-[#00236f] hover:underline px-4 py-2"
          >
            {showAll ? "Réduire l'historique" : "Voir tout l'historique"}
          </button>
        </div>
      </div>
      
    </div>
  );
}
