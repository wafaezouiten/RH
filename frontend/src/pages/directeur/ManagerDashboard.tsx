import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { 
  ClipboardList, 
  CalendarX, 
  Users, 
  Check, 
  X, 
  ChevronLeft, 
  ChevronRight,
  Lightbulb,
  Plus,
  Search,
  Filter,
  Edit2,
  Trash2,
  Mail,
  Building2,
  Briefcase,
  Eye
} from 'lucide-react';
import api from '../../lib/axios';
import { PersonnelForm, PersonnelFormData } from '../../components/forms/PersonnelForm';

export function ManagerDashboard() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'team'>('dashboard');
  const [teamRequests, setTeamRequests] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [stats, setStats] = useState<any>({ team_total: 0, pending_count: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [toast, setToast] = useState<{message: string, type: 'success' | 'info'} | null>(null);

  // Employee CRUD Modal states
  const [isEmployeeModalOpen, setIsEmployeeModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<any>(null);
  const [formErrors, setFormErrors] = useState<Record<string, string[]> | null>(null);

  // Employee Details Modal states
  const [selectedEmployeeForDetails, setSelectedEmployeeForDetails] = useState<any>(null);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);

  // Conge decision modal states
  const [isDecisionModalOpen, setIsDecisionModalOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<any>(null);
  const [decisionType, setDecisionType] = useState<'approve' | 'reject'>('approve');
  const [decisionComment, setDecisionComment] = useState('');

  // Get manager details from localStorage
  const managerString = localStorage.getItem('user');
  const manager = managerString ? JSON.parse(managerString) : null;
  const managerDeptId = manager?.departement_id || '';
  const managerDeptNom = manager?.departement?.nom || 'Mon Département';

  const showToast = (message: string, type: 'success' | 'info' = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchData = async () => {
    try {
      const [dashRes, empRes] = await Promise.all([
        api.get('/manager/dashboard'),
        api.get('/manager/employees')
      ]);

      setTeamRequests(dashRes.data.team_requests || []);
      setStats(dashRes.data.stats || { team_total: 0, pending_count: 0 });
      setEmployees(empRes.data || []);
    } catch (error) {
      console.error('Error fetching manager data', error);
      showToast('Erreur lors du chargement des données.', 'info');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Handle Conge Accept/Reject
  const openDecisionModal = (request: any, type: 'approve' | 'reject') => {
    setSelectedRequest(request);
    setDecisionType(type);
    setDecisionComment('');
    setIsDecisionModalOpen(true);
  };

  const submitDecision = async () => {
    if (!selectedRequest) return;
    try {
      const statusId = decisionType === 'approve' ? 2 : 3;
      await api.patch(`/manager/conges/${selectedRequest.id}/status`, {
        statut_id: statusId,
        commentaire_manager: decisionComment
      });

      showToast(
        decisionType === 'approve' 
          ? 'Demande approuvée avec succès (en attente de la décision finale RH).' 
          : 'Demande refusée.', 
        'success'
      );
      
      setIsDecisionModalOpen(false);
      fetchData();
    } catch (error) {
      console.error('Error submitting decision', error);
      showToast('Erreur lors du traitement de la demande.', 'info');
    }
  };

  // Employee CRUD Actions
  const handleAddEmployee = () => {
    setEditingEmployee(null);
    setFormErrors(null);
    setIsEmployeeModalOpen(true);
  };

  const handleEditEmployee = (emp: any) => {
    setFormErrors(null);
    setEditingEmployee({
      id: emp.id,
      nom: emp.name,
      prenom: emp.prenom,
      email: emp.email,
      departement_id: emp.departement_id,
      role_id: emp.role_id
    });
    setIsEmployeeModalOpen(true);
  };

  const handleViewEmployeeDetails = (emp: any) => {
    setSelectedEmployeeForDetails(emp);
    setIsDetailsModalOpen(true);
  };

  const handleDirectDecision = async (request: any, type: 'approve' | 'reject') => {
    try {
      const statusId = type === 'approve' ? 2 : 3;
      await api.patch(`/manager/conges/${request.id}/status`, {
        statut_id: statusId,
        commentaire_manager: ''
      });

      showToast(
        type === 'approve' 
          ? 'Demande approuvée avec succès (en attente de la décision finale RH).' 
          : 'Demande refusée.', 
        'success'
      );
      
      fetchData();
    } catch (error) {
      console.error('Error submitting decision', error);
      showToast('Erreur lors du traitement de la demande.', 'info');
    }
  };

  const handleFormSubmit = async (formData: PersonnelFormData) => {
    try {
      setFormErrors(null);
      if (editingEmployee) {
        // Edit mode
        await api.put(`/manager/employees/${editingEmployee.id}`, {
          name: formData.nom,
          prenom: formData.prenom,
          email: formData.email
        });
        showToast('Fiche employé mise à jour avec succès.', 'success');
      } else {
        // Add mode
        await api.post('/manager/employees', {
          name: formData.nom,
          prenom: formData.prenom,
          email: formData.email,
          password: formData.password
        });
        showToast('Employé ajouté avec succès à votre département.', 'success');
      }
      setIsEmployeeModalOpen(false);
      fetchData();
    } catch (error: any) {
      console.error('Error saving employee', error);
      if (error.response?.status === 422 && error.response?.data?.errors) {
        setFormErrors(error.response.data.errors);
        showToast("Erreur de validation. Veuillez vérifier les champs.", "info");
      } else {
        showToast(error.response?.data?.message || "Erreur lors de l'enregistrement de l'employé.", 'info');
      }
    }
  };

  const handleDeleteEmployee = async (id: number) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cet employé de votre équipe ?')) return;
    try {
      await api.delete(`/manager/employees/${id}`);
      showToast('Employé supprimé de votre équipe.', 'success');
      fetchData();
    } catch (error) {
      console.error('Error deleting employee', error);
      showToast('Erreur lors de la suppression.', 'info');
    }
  };

  // Calculate current week dates (Mon-Fri)
  const getWeekDates = () => {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const monday = new Date(today);
    const diff = today.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
    monday.setDate(diff);
    monday.setHours(0, 0, 0, 0);

    const week = [];
    const dayNames = ['LUN', 'MAR', 'MER', 'JEU', 'VEN'];
    for (let i = 0; i < 5; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      week.push({
        name: dayNames[i],
        dateStr: d.toLocaleDateString('fr-FR', { day: '2-digit' }),
        fullDate: d
      });
    }
    return week;
  };

  const weekDates = getWeekDates();

  // Filter requests that need action (excluding manager's own requests)
  const pendingActionRequests = teamRequests.filter(
    (r) => r.validation_manager === 'en_attente' && r.statut_conge_id === 1 && r.user?.id !== manager?.id
  );

  // Compute stats: absents today (conge overlaps with today and is approved/pre-approved)
  const absentsTodayCount = employees.filter((emp) => {
    return teamRequests.some((r) => {
      if (r.user?.id !== emp.id) return false;
      if (r.statut_conge_id === 3 || r.validation_manager === 'refuse') return false;
      const start = new Date(r.date_debut);
      const end = new Date(r.date_fin);
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);
      const today = new Date();
      return today >= start && today <= end;
    });
  }).length;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#f8fafc]">
        <div className="w-8 h-8 border-4 border-[#00236f]/20 border-t-[#00236f] rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 font-sans min-h-screen bg-[#f8fafc]">
      
      {/* Toast Notification */}
      {toast && (
        <div className={`fixed top-6 right-6 px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 z-50 text-[14px] font-semibold animate-in slide-in-from-top-5 fade-in duration-300 bg-[#00236f] text-white`}>
          <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center">
            <span className="text-[10px]">✓</span>
          </div>
          {toast.message}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-[32px] font-semibold text-[#00236f] tracking-tight leading-tight">
            Tableau de Bord
          </h1>
          <p className="text-[15px] font-medium text-slate-600 mt-2">
            Département : <span className="font-bold text-[#00236f]">{managerDeptNom}</span>
          </p>
        </div>
        
        {/* Tab Switchers */}
        <div className="flex items-center bg-slate-100 p-1.5 rounded-xl border border-slate-200 shadow-sm self-start md:self-auto">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`px-5 py-2.5 rounded-lg text-[13px] font-bold transition-all ${activeTab === 'dashboard' ? 'bg-white text-[#00236f] shadow-sm' : 'text-slate-500 hover:text-[#00236f]'}`}
          >
            Tableau de Bord
          </button>
          <button 
            onClick={() => setActiveTab('team')}
            className={`px-5 py-2.5 rounded-lg text-[13px] font-bold transition-all ${activeTab === 'team' ? 'bg-white text-[#00236f] shadow-sm' : 'text-slate-500 hover:text-[#00236f]'}`}
          >
            Mon Équipe ({employees.length})
          </button>
        </div>
      </div>

      {activeTab === 'dashboard' ? (
        <>
          {/* KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Pending Requests */}
            <div className="bg-white rounded-2xl p-6 shadow-[0_2px_10px_rgb(0,0,0,0.04)] border border-slate-100 flex flex-col justify-between h-[160px]">
              <div className="flex justify-between items-start">
                <div className="w-10 h-10 rounded-lg bg-[#fff7ed] flex items-center justify-center">
                  <ClipboardList className="w-5 h-5 text-orange-700" />
                </div>
                {pendingActionRequests.length > 0 && (
                  <span className="px-3 py-1 bg-[#fff7ed] text-orange-800 text-[10px] font-extrabold rounded-md tracking-wider uppercase animate-pulse">
                    À Traiter
                  </span>
                )}
              </div>
              <div className="mt-4">
                <p className="text-[13px] font-semibold text-slate-500 mb-1">Demandes de congés à valider</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-[36px] font-semibold text-[#00236f] leading-none">{pendingActionRequests.length}</span>
                  <span className="text-[14px] font-medium text-slate-400">requêtes</span>
                </div>
              </div>
            </div>

            {/* Absent Today */}
            <div className="bg-white rounded-2xl p-6 shadow-[0_2px_10px_rgb(0,0,0,0.04)] border border-slate-100 flex flex-col justify-between h-[160px]">
              <div className="flex justify-between items-start">
                <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center">
                  <CalendarX className="w-5 h-5 text-emerald-600" />
                </div>
                <span className="px-3 py-1 bg-emerald-50 text-emerald-700 text-[10px] font-extrabold rounded-md tracking-wider uppercase">
                  Aujourd'hui
                </span>
              </div>
              <div className="mt-4">
                <p className="text-[13px] font-semibold text-slate-500 mb-1">Absents aujourd'hui</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-[36px] font-semibold text-[#00236f] leading-none">{absentsTodayCount}</span>
                  <span className="text-[14px] font-medium text-slate-400">personnes</span>
                </div>
              </div>
            </div>

            {/* Team Size */}
            <div className="bg-white rounded-2xl p-6 shadow-[0_2px_10px_rgb(0,0,0,0.04)] border border-slate-100 flex flex-col justify-between h-[160px]">
              <div className="flex justify-between items-start">
                <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
                  <Users className="w-5 h-5 text-[#00236f]" />
                </div>
              </div>
              <div className="mt-4">
                <p className="text-[13px] font-semibold text-slate-500 mb-1">Taille de l'équipe</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-[36px] font-semibold text-[#00236f] leading-none">{employees.length}</span>
                  <span className="text-[14px] font-medium text-slate-400">employés actifs</span>
                </div>
              </div>
            </div>

          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Action Needed Column */}
            <div className="lg:col-span-1 space-y-4">
              <div className="flex items-center justify-between pb-2">
                <h2 className="text-[18px] font-bold text-[#00236f]">Demandes en attente</h2>
                <span className="bg-slate-200 text-slate-700 px-2 py-0.5 rounded text-xs font-bold">{pendingActionRequests.length}</span>
              </div>
              
              <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
                {pendingActionRequests.length === 0 ? (
                  <div className="bg-white p-6 rounded-xl border border-slate-100 text-center text-slate-400 text-sm">
                    Aucune demande à traiter.
                  </div>
                ) : (
                  pendingActionRequests.map((request) => (
                    <div key={request.id} className="bg-white p-4 rounded-xl shadow-[0_2px_10px_rgb(0,0,0,0.03)] border border-slate-100 flex items-center justify-between relative overflow-hidden">
                      <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#ad4d28]"></div>
                      <div className="flex items-center gap-3 pl-2">
                        <div className="w-9 h-9 rounded-full bg-slate-200 text-slate-600 font-bold flex items-center justify-center text-sm">
                          {request.user?.prenom?.charAt(0)}{request.user?.name?.charAt(0)}
                        </div>
                        <div>
                          <h4 className="text-[14px] font-bold text-[#00236f] tracking-tight">
                            {request.user?.prenom} {request.user?.name}
                          </h4>
                          <p className="text-[11px] font-medium text-slate-500 mt-0.5">
                            {request.type_conge?.name} • {new Date(request.date_debut).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' })} au {new Date(request.date_fin).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' })}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button 
                          onClick={() => handleDirectDecision(request, 'approve')}
                          className="w-8 h-8 rounded-full border border-emerald-100 text-emerald-600 flex items-center justify-center hover:bg-emerald-50 transition-colors"
                          title="Valider"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDirectDecision(request, 'reject')}
                          className="w-8 h-8 rounded-full border border-red-100 text-red-500 flex items-center justify-center hover:bg-red-50 transition-colors"
                          title="Refuser"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Team Members Column */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between pb-2">
                <h2 className="text-[18px] font-bold text-[#00236f]">Membres de l'équipe</h2>
                <span className="bg-slate-200 text-slate-700 px-2 py-0.5 rounded text-xs font-bold">{employees.length} collaborateurs</span>
              </div>

              <div className="bg-white rounded-xl shadow-[0_2px_10px_rgb(0,0,0,0.03)] border border-slate-100 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50/50 border-b border-slate-100">
                        <th className="py-3 px-5 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Collaborateur</th>
                        <th className="py-3 px-5 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Poste</th>
                        <th className="py-3 px-5 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Email</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {employees.length === 0 ? (
                        <tr>
                          <td colSpan={3} className="py-8 text-center text-slate-500 text-sm">Aucun membre dans votre équipe.</td>
                        </tr>
                      ) : (
                        employees.map((member) => (
                          <tr key={member.id} className="hover:bg-slate-50/30 transition-colors">
                            <td className="py-3.5 px-5">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-blue-100 text-[#00236f] font-bold text-xs flex items-center justify-center uppercase shrink-0">
                                  {member.prenom?.charAt(0)}{member.name?.charAt(0)}
                                </div>
                                <div>
                                  <span className="text-[13px] font-bold text-slate-800 block">
                                    {member.prenom} {member.name}
                                  </span>
                                  <div className="flex items-center gap-1 mt-0.5">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                                    <span className="text-[10px] font-medium text-slate-400">Actif</span>
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="py-3.5 px-5">
                              <span className="text-[12px] font-semibold text-slate-600">
                                {member.role?.name || 'Employé'}
                              </span>
                            </td>
                            <td className="py-3.5 px-5">
                              <span className="text-[12px] text-slate-500 font-medium">
                                {member.email}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

          </div>

          {/* Team Leave Request History */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-[0_2px_10px_rgb(0,0,0,0.04)] overflow-hidden mt-8">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/20">
              <div>
                <h3 className="text-base font-bold text-[#00236f]">Historique des demandes de l'équipe</h3>
                <p className="text-xs text-slate-500 mt-1">Consultez toutes les demandes de congés de votre département et leur état de validation.</p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[800px]">
                <thead>
                  <tr className="bg-slate-50/50 border-b border-slate-100">
                    <th className="py-4 px-6 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Collaborateur</th>
                    <th className="py-4 px-6 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Type</th>
                    <th className="py-4 px-6 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Période / Durée</th>
                    <th className="py-4 px-6 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Motif</th>
                    <th className="py-4 px-6 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Validation Manager</th>
                    <th className="py-4 px-6 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Statut Final (RH)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {teamRequests.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-500 text-sm">Aucune demande trouvée.</td>
                    </tr>
                  ) : (
                    teamRequests.map((request) => {
                      const start = new Date(request.date_debut);
                      const end = new Date(request.date_fin);
                      const diffTime = Math.abs(end.getTime() - start.getTime());
                      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

                      // Badges for manager validation
                      const getManagerValidationBadge = (status: string) => {
                        switch (status) {
                          case 'approuve':
                            return <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-200">Pré-approuvé</span>;
                          case 'refuse':
                            return <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-red-50 text-red-700 text-[10px] font-bold border border-red-200">Refusé</span>;
                          case 'en_attente':
                          default:
                            return <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-orange-50 text-orange-700 text-[10px] font-bold border border-orange-200">En attente</span>;
                        }
                      };

                      // Badges for final RH decision
                      const getRhStatusBadge = (statusId: number) => {
                        switch (statusId) {
                          case 1:
                            return <span className="inline-flex items-center px-2.5 py-1 rounded bg-[#6e2c001a] text-[#f39461] text-[10px] font-bold uppercase tracking-wider">En attente</span>;
                          case 2:
                            return <span className="inline-flex items-center px-2.5 py-1 rounded bg-[#6cf8bb] text-[#00714d] text-[10px] font-bold uppercase tracking-wider">Validé</span>;
                          case 3:
                            return <span className="inline-flex items-center px-2.5 py-1 rounded bg-[#ffdad6] text-[#93000a] text-[10px] font-bold uppercase tracking-wider">Refusé</span>;
                          default:
                            return <span className="inline-flex items-center px-2.5 py-1 rounded bg-slate-100 text-slate-600 text-[10px] font-bold uppercase tracking-wider">Inconnu</span>;
                        }
                      };

                      return (
                        <tr key={request.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="py-4 px-6">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-700 font-bold flex items-center justify-center text-xs">
                                {request.user?.prenom?.charAt(0)}{request.user?.name?.charAt(0)}
                              </div>
                              <div>
                                <div className="text-[14px] font-bold text-[#00236f]">{request.user?.prenom} {request.user?.name}</div>
                                {request.user?.id === manager?.id && (
                                  <span className="text-[9px] bg-blue-50 text-blue-700 font-extrabold uppercase px-1.5 py-0.5 rounded tracking-wide border border-blue-200/50 mt-0.5 inline-block">Moi</span>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-6">
                            <span className="text-[13px] font-semibold text-slate-700">{request.type_conge?.name || 'Congé'}</span>
                          </td>
                          <td className="py-4 px-6">
                            <div className="text-[13px] font-semibold text-slate-700">
                              du {start.toLocaleDateString('fr-FR')} au {end.toLocaleDateString('fr-FR')}
                            </div>
                            <div className="text-[11px] text-slate-400 font-medium mt-0.5">
                              {diffDays} jour{diffDays > 1 ? 's' : ''}
                            </div>
                          </td>
                          <td className="py-4 px-6">
                            <span className="text-[12px] text-slate-500 max-w-[200px] truncate block" title={request.motif}>
                              {request.motif || '-'}
                            </span>
                          </td>
                          <td className="py-4 px-6">
                            <div className="flex flex-col gap-1 items-start">
                              {getManagerValidationBadge(request.validation_manager)}
                              {request.commentaire_manager && (
                                <span className="text-[10px] text-slate-500 italic max-w-[150px] truncate" title={request.commentaire_manager}>
                                  Note: {request.commentaire_manager}
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-4 px-6">
                            {getRhStatusBadge(request.statut_conge_id)}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Analytics Banner */}
          <div className="bg-[#143265] rounded-xl p-5 shadow-lg flex items-center gap-5 text-white mt-10">
            <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center shrink-0">
              <Lightbulb className="w-6 h-6 text-blue-100" />
            </div>
            <div>
              <h3 className="text-[15px] font-bold tracking-tight">Espace de validation manager</h3>
              <p className="text-[13px] text-blue-100/80 font-medium mt-1">
                Vos validations intermédiaire permettent de guider la direction RH dans ses décisions finales d'approbation des congés de votre équipe.
              </p>
            </div>
          </div>
        </>
      ) : (
        /* Tab Mon Equipe - Employee CRUD */
        <div className="space-y-6">
          <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
            <div className="text-[15px] font-semibold text-slate-700">
              Membres de l'équipe du département <span className="font-bold text-[#00236f]">{managerDeptNom}</span>
            </div>
            <button 
              onClick={handleAddEmployee}
              className="flex items-center gap-2 bg-[#00236f] hover:bg-[#00174a] text-white px-4 py-2 rounded-lg font-semibold text-[13px] transition-colors shadow-sm"
            >
              <Plus className="w-4 h-4" />
              Ajouter un membre
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-slate-100 shadow-[0_2px_10px_rgb(0,0,0,0.04)] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[800px]">
                <thead>
                  <tr className="bg-slate-50/50 border-b border-slate-100">
                    <th className="py-4 px-6 text-[11px] font-bold text-slate-400 uppercase tracking-widest w-[250px]">Collaborateur</th>
                    <th className="py-4 px-6 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Poste / Rôle</th>
                    <th className="py-4 px-6 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Email</th>
                    <th className="py-4 px-6 text-[11px] font-bold text-slate-400 uppercase tracking-widest text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {employees.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-slate-500">Aucun employé dans votre département.</td>
                    </tr>
                  ) : (
                    employees.map((emp) => (
                      <tr key={emp.id} className="hover:bg-slate-50/50 transition-colors group">
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-3.5">
                            <div className="w-10 h-10 rounded-full bg-[#eef2f6] text-[#00236f] font-bold flex items-center justify-center text-base">
                              {emp.prenom?.charAt(0)}{emp.name?.charAt(0)}
                            </div>
                            <div>
                              <div className="text-[14px] font-bold text-[#00236f]">{emp.prenom} {emp.name}</div>
                              <div className="flex items-center gap-1.5 mt-0.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                                <span className="text-[11px] font-semibold text-slate-400">Actif</span>
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <div className="text-[13px] font-semibold text-slate-700 flex items-center gap-2">
                            <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                            {emp.role?.name || 'Employé'}
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <div className="text-[13px] font-semibold text-slate-600 flex items-center gap-1.5">
                            <Mail className="w-3.5 h-3.5 text-slate-400" />
                            {emp.email}
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <div className="flex items-center justify-end gap-1">
                            <button 
                              onClick={() => handleViewEmployeeDetails(emp)}
                              className="p-2 text-slate-400 hover:text-[#00236f] hover:bg-slate-50 rounded-lg transition-colors border border-transparent hover:border-slate-100"
                              title="Détails"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => handleEditEmployee(emp)}
                              className="p-2 text-slate-400 hover:text-[#00236f] hover:bg-blue-50 rounded-lg transition-colors border border-transparent hover:border-blue-100"
                              title="Modifier"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => handleDeleteEmployee(emp.id)}
                              className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-100"
                              title="Supprimer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Employee Modal Overlay via Portal */}
      {isEmployeeModalOpen && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-[9999] flex items-start justify-center p-4 bg-slate-900/40 backdrop-blur-sm overflow-y-auto py-10">
          <div className="animate-in fade-in zoom-in-95 duration-200 w-full max-w-4xl relative mt-4 mb-8">
            <PersonnelForm 
              initialData={editingEmployee}
              // Force the departement and role to be the manager's own department and role 'Employee' (role_id = 4)
              departements={[{ id: managerDeptId, nom: managerDeptNom }]}
              roles={[{ id: 4, name: 'Employé' }]}
              onCancel={() => setIsEmployeeModalOpen(false)}
              onSubmit={handleFormSubmit}
              serverErrors={formErrors}
            />
          </div>
        </div>,
        document.body
      )}

      {/* Employee Details Modal via Portal */}
      {isDetailsModalOpen && selectedEmployeeForDetails && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden w-full max-w-4xl max-h-[85vh] flex flex-col animate-in fade-in zoom-in-95 duration-200">
            <div className="bg-slate-50/50 px-8 py-5 border-b border-slate-100 flex justify-between items-center">
              <div>
                <h3 className="text-lg font-bold text-[#00236f]">
                  Dossier Collaborateur
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Consultez les informations et l'historique de congés de l'employé.
                </p>
              </div>
              <button 
                onClick={() => setIsDetailsModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-200 rounded-full transition-colors font-bold"
              >
                ✕
              </button>
            </div>
            
            <div className="p-8 overflow-y-auto space-y-6 flex-1">
              {/* Employee Summary Card */}
              <div className="bg-slate-50 border border-slate-100 p-6 rounded-xl flex flex-col md:flex-row items-center gap-6">
                <div className="w-16 h-16 rounded-full bg-[#edf4ff] text-[#00236f] font-bold text-2xl flex items-center justify-center shadow-inner">
                  {selectedEmployeeForDetails.prenom?.charAt(0)}{selectedEmployeeForDetails.name?.charAt(0)}
                </div>
                <div className="text-center md:text-left flex-1">
                  <h4 className="text-base font-bold text-[#00236f]">
                    {selectedEmployeeForDetails.prenom} {selectedEmployeeForDetails.name}
                  </h4>
                  <p className="text-sm text-slate-500 mt-0.5">{selectedEmployeeForDetails.email}</p>
                  <p className="text-xs text-slate-400 mt-1 capitalize">Département : {selectedEmployeeForDetails.departement?.nom || managerDeptNom}</p>
                </div>
                
                {/* Stats */}
                <div className="flex gap-4 border-t md:border-t-0 md:border-l border-slate-200 pt-4 md:pt-0 md:pl-6 w-full md:w-auto justify-around md:justify-start">
                  <div className="text-center">
                    <span className="block text-2xl font-bold text-[#00236f]">
                      {(() => {
                        const employeeRequests = teamRequests.filter(r => r.user?.id === selectedEmployeeForDetails.id);
                        return employeeRequests
                          .filter(r => r.statut_conge_id === 2)
                          .reduce((sum, r) => {
                            const start = new Date(r.date_debut);
                            const end = new Date(r.date_fin);
                            const diffTime = Math.abs(end.getTime() - start.getTime());
                            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
                            return sum + diffDays;
                          }, 0);
                      })()}
                    </span>
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">Jours pris (RH)</span>
                  </div>
                  <div className="text-center md:ml-8">
                    <span className="block text-2xl font-bold text-[#00236f]">
                      {teamRequests.filter(r => r.user?.id === selectedEmployeeForDetails.id && r.statut_conge_id === 1).length}
                    </span>
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">En cours</span>
                  </div>
                </div>
              </div>

              {/* History Table */}
              <div className="space-y-3">
                <h4 className="text-sm font-bold text-[#00236f] tracking-tight">Historique des demandes</h4>
                
                <div className="bg-white border border-slate-100 rounded-xl overflow-hidden shadow-sm">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50/50 border-b border-slate-100">
                        <th className="py-3 px-5 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Type</th>
                        <th className="py-3 px-5 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Période / Durée</th>
                        <th className="py-3 px-5 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Motif</th>
                        <th className="py-3 px-5 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Validation Mgr</th>
                        <th className="py-3 px-5 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Statut (RH)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(() => {
                        const employeeRequests = teamRequests.filter(r => r.user?.id === selectedEmployeeForDetails.id);
                        if (employeeRequests.length === 0) {
                          return (
                            <tr>
                              <td colSpan={5} className="py-6 text-center text-slate-400 text-sm">Aucune demande soumise par ce collaborateur.</td>
                            </tr>
                          );
                        }
                        return employeeRequests.map((request) => {
                          const start = new Date(request.date_debut);
                          const end = new Date(request.date_fin);
                          const diffTime = Math.abs(end.getTime() - start.getTime());
                          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

                          const getManagerBadge = (status: string) => {
                            switch (status) {
                              case 'approuve':
                                return <span className="inline-flex items-center px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[9px] font-extrabold border border-emerald-200 uppercase">Pré-approuvé</span>;
                              case 'refuse':
                                return <span className="inline-flex items-center px-2 py-0.5 rounded bg-red-50 text-red-700 text-[9px] font-extrabold border border-red-200 uppercase">Refusé</span>;
                              case 'en_attente':
                              default:
                                return <span className="inline-flex items-center px-2 py-0.5 rounded bg-orange-50 text-orange-700 text-[9px] font-extrabold border border-orange-200 uppercase">Attente</span>;
                            }
                          };

                          const getRhBadge = (statusId: number) => {
                            switch (statusId) {
                              case 1:
                                return <span className="inline-flex items-center px-2 py-0.5 rounded bg-[#6e2c001a] text-[#f39461] text-[9px] font-bold uppercase">En attente</span>;
                              case 2:
                                return <span className="inline-flex items-center px-2 py-0.5 rounded bg-[#6cf8bb] text-[#00714d] text-[9px] font-bold uppercase">Validé</span>;
                              case 3:
                                return <span className="inline-flex items-center px-2 py-0.5 rounded bg-[#ffdad6] text-[#93000a] text-[9px] font-bold uppercase">Refusé</span>;
                              default:
                                return <span className="inline-flex items-center px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[9px] font-bold uppercase">Inconnu</span>;
                            }
                          };

                          return (
                            <tr key={request.id} className="hover:bg-slate-50/30 transition-colors text-[13px]">
                              <td className="py-3 px-5 font-semibold text-slate-700">{request.type_conge?.name || 'Congé'}</td>
                              <td className="py-3 px-5 font-medium text-slate-600">
                                du {start.toLocaleDateString('fr-FR')} au {end.toLocaleDateString('fr-FR')}
                                <span className="block text-[10px] text-slate-400 font-normal mt-0.5">
                                  {diffDays} jour{diffDays > 1 ? 's' : ''}
                                </span>
                              </td>
                              <td className="py-3 px-5 text-slate-500 max-w-[200px] truncate" title={request.motif}>{request.motif || '-'}</td>
                              <td className="py-3 px-5">
                                <div className="flex flex-col gap-0.5 items-start">
                                  {getManagerBadge(request.validation_manager)}
                                  {request.commentaire_manager && (
                                    <span className="text-[9px] text-slate-400 italic max-w-[120px] truncate" title={request.commentaire_manager}>
                                      Note: {request.commentaire_manager}
                                    </span>
                                  )}
                                </div>
                              </td>
                              <td className="py-3 px-5">{getRhBadge(request.statut_conge_id)}</td>
                            </tr>
                          );
                        });
                      })()}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
            
            <div className="px-8 py-4 border-t border-slate-100 bg-slate-50/50 flex justify-end">
              <button 
                onClick={() => setIsDetailsModalOpen(false)}
                className="px-5 py-2 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors shadow-sm"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Decision Modal (Approve/Reject with comment) */}
      {isDecisionModalOpen && selectedRequest && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden w-full max-w-md animate-in fade-in zoom-in-95 duration-200">
            <div className="bg-slate-50/50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-base font-semibold text-[#00236f]">
                {decisionType === 'approve' ? 'Valider la demande' : 'Refuser la demande'}
              </h3>
              <button 
                onClick={() => setIsDecisionModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>
            
            <div className="p-6 space-y-4">
              <div className="bg-blue-50/30 p-3 rounded-lg border border-blue-100/50 text-[13px] text-slate-700">
                <span className="font-bold">Collaborateur :</span> {selectedRequest.user?.prenom} {selectedRequest.user?.name}<br/>
                <span className="font-bold">Dates :</span> du {new Date(selectedRequest.date_debut).toLocaleDateString('fr-FR')} au {new Date(selectedRequest.date_fin).toLocaleDateString('fr-FR')}<br/>
                {selectedRequest.motif && <><span className="font-bold">Motif :</span> {selectedRequest.motif}</>}
              </div>

              <div className="space-y-1.5">
                <label className="block text-[13px] font-semibold text-slate-600">
                  Commentaire / Remarques (optionnel)
                </label>
                <textarea 
                  rows={3}
                  value={decisionComment}
                  onChange={(e) => setDecisionComment(e.target.value)}
                  placeholder="Saisissez une note explicative..."
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00236f]/20 focus:border-[#00236f] resize-none"
                />
              </div>
            </div>

            <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/50 flex justify-end gap-2">
              <button 
                onClick={() => setIsDecisionModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-500 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
              >
                Annuler
              </button>
              <button 
                onClick={submitDecision}
                className={`px-4 py-2 text-xs font-semibold text-white rounded-lg transition-colors shadow-sm ${decisionType === 'approve' ? 'bg-[#00236f] hover:bg-[#00174a]' : 'bg-red-600 hover:bg-red-700'}`}
              >
                Confirmer
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

    </div>
  );
}
