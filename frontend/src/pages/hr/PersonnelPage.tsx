import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Plus, Search, Filter, Edit2, MoreVertical, Building2, Briefcase, MapPin, Trash2, Mail } from 'lucide-react';
import { PersonnelForm, PersonnelFormData } from "../../components/forms/PersonnelForm";
import api from '../../lib/axios';

export function PersonnelPage({ readOnly = false }: { readOnly?: boolean }) {
  const [personnelList, setPersonnelList] = useState<any[]>([]);
  const [departements, setDepartements] = useState<any[]>([]);
  const [roles, setRoles] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<any>(null);
  const [formErrors, setFormErrors] = useState<Record<string, string[]> | null>(null);
  const [toast, setToast] = useState<{message: string, type: 'success'|'info'} | null>(null);

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDeptId, setSelectedDeptId] = useState('');

  const fetchData = async () => {
    try {
      const [empRes, depRes, roleRes] = await Promise.all([
        api.get('/rh/employees?all=true'),
        api.get('/rh/departements?all=true'),
        api.get('/rh/roles')
      ]);
      setPersonnelList(empRes.data);
      setDepartements(depRes.data);
      setRoles(roleRes.data);
    } catch (error) {
      console.error("Erreur lors de la récupération des données", error);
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

  const handleAddClick = () => {
    setEditingEmployee(null);
    setFormErrors(null);
    setIsModalOpen(true);
  };

  const handleEditClick = (employee: any) => {
    setEditingEmployee(employee);
    setFormErrors(null);
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (data: PersonnelFormData) => {
    try {
      setFormErrors(null);
      if (editingEmployee) {
        // Edit mode
        await api.put(`/rh/employees/${editingEmployee.id}`, {
          name: data.nom,
          prenom: data.prenom,
          email: data.email,
          departement_id: data.departement_id,
          role_id: data.role_id,
        });
        showToast("La fiche employé a été mise à jour avec succès.", "success");
      } else {
        // Add mode
        await api.post('/rh/employees', {
          name: data.nom,
          prenom: data.prenom,
          email: data.email,
          password: data.password,
          departement_id: data.departement_id,
          role_id: data.role_id,
        });
        showToast("L'employé a été ajouté avec succès au système.", "success");
      }
      fetchData();
      setIsModalOpen(false);
    } catch (error: any) {
      console.error("Erreur d'enregistrement", error);
      if (error.response?.status === 422 && error.response?.data?.errors) {
        setFormErrors(error.response.data.errors);
        showToast("Erreur de validation. Veuillez vérifier les champs.", "info");
      } else {
        showToast("Une erreur est survenue lors de l'enregistrement.", "info");
      }
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer cet employé ?")) return;
    try {
      await api.delete(`/rh/employees/${id}`);
      showToast("L'employé a été supprimé.", "success");
      fetchData();
    } catch (error) {
      console.error("Erreur suppression", error);
      showToast("Erreur lors de la suppression.", "info");
    }
  };

  // Derived filtered list
  const filteredPersonnel = personnelList.filter((emp) => {
    const fullName = `${emp.prenom || ''} ${emp.name || ''}`.toLowerCase();
    const roleName = (emp.role?.name || '').toLowerCase();
    const emailStr = (emp.email || '').toLowerCase();
    const searchLower = searchTerm.toLowerCase();

    const nameMatch = fullName.includes(searchLower) || roleName.includes(searchLower) || emailStr.includes(searchLower);
    const deptMatch = !selectedDeptId || String(emp.departement_id) === String(selectedDeptId);
    return nameMatch && deptMatch;
  });

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 font-sans min-h-screen bg-[#f8fafc]">
      
      {/* Toast Notification */}
      {toast && (
        <div className={`fixed top-6 right-6 px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 z-50 text-[14px] font-semibold animate-in slide-in-from-top-5 fade-in duration-300 ${toast.type === 'success' ? 'bg-[#006f4e] text-white' : 'bg-[#00236f] text-white'}`}>
           <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center">
             <span className="text-[10px]">✓</span>
           </div>
           {toast.message}
        </div>
      )}

      {/* Header Area */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-[32px] font-semibold text-[#00236f] tracking-tight leading-tight">
            Annuaire & Employés
          </h1>
          <p className="text-[15px] font-medium text-slate-600 mt-2">
            {readOnly ? "Consultez les fiches du personnel et la structure de l'organisation." : "Gérez les fiches du personnel et la structure de l'organisation."}
          </p>
        </div>
        
        {!readOnly && (
          <button 
            onClick={handleAddClick}
            className="flex items-center gap-2 bg-[#00236f] hover:bg-[#00174a] text-white px-5 py-2.5 rounded-lg font-semibold text-[14px] transition-colors shadow-sm"
          >
            <Plus className="w-5 h-5" />
            Ajouter un employé
          </button>
        )}
      </div>

      {/* Controls & Search */}
      <div className="bg-white p-4 rounded-2xl shadow-[0_2px_10px_rgb(0,0,0,0.04)] border border-slate-100 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input 
            type="text" 
            placeholder="Rechercher par nom, métier ou email..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#00236f]/20 focus:bg-white transition-colors"
          />
        </div>
        
        <div className="flex gap-2 w-full md:w-auto">
          <select 
            value={selectedDeptId}
            onChange={(e) => setSelectedDeptId(e.target.value)}
            className="flex-1 md:w-48 appearance-none bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-[13px] font-semibold text-slate-700 outline-none hover:bg-slate-100 transition-colors bg-white cursor-pointer"
          >
            <option value="">Tous les départements</option>
            {departements.map((d) => (
              <option key={d.id} value={d.id}>{d.nom}</option>
            ))}
          </select>
          <button className="p-2.5 text-slate-500 hover:text-[#00236f] hover:bg-slate-50 border border-slate-200 rounded-xl transition-colors shrink-0">
            <Filter className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Table View */}
      <div className="bg-white rounded-2xl shadow-[0_2px_10px_rgb(0,0,0,0.04)] border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[900px]">
             <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100">
                    <th className="py-4 px-6 text-[11px] font-bold text-slate-400 uppercase tracking-widest w-[300px]">Employé</th>
                    <th className="py-4 px-6 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Rôle & Département</th>
                    <th className="py-4 px-6 text-[11px] font-bold text-slate-400 uppercase tracking-widest hidden md:table-cell">Email</th>
                    <th className="py-4 px-6 text-[11px] font-bold text-slate-400 uppercase tracking-widest hidden lg:table-cell">Statut</th>
                    {!readOnly && <th className="py-4 px-6 text-[11px] font-bold text-slate-400 uppercase tracking-widest text-right">Actions</th>}
                </tr>
             </thead>
             <tbody className="divide-y divide-slate-100">
                {isLoading ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-500">Chargement des données...</td>
                  </tr>
                ) : filteredPersonnel.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-500">Aucun employé trouvé.</td>
                  </tr>
                ) : filteredPersonnel.map((emp) => (
                  <tr key={emp.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-4">
                        <div className="w-11 h-11 rounded-full bg-slate-200 flex items-center justify-center text-slate-500 font-bold text-lg shadow-sm">
                          {emp.prenom?.charAt(0) || ''}{emp.name?.charAt(0) || ''}
                        </div>
                        <div>
                          <div className="text-[14px] font-bold text-[#00236f]">{emp.prenom} {emp.name}</div>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                            <span className="text-[12px] font-medium text-slate-500">Actif</span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="text-[13px] font-bold text-slate-700 flex items-center gap-2">
                        <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                        {emp.role?.name || 'Rôle non défini'}
                      </div>
                      <div className="text-[12px] text-slate-500 flex items-center gap-1.5 mt-1">
                        <Building2 className="w-3.5 h-3.5 text-slate-400" />
                        Dép : {emp.departement?.nom || 'Département non défini'}
                      </div>
                    </td>
                    <td className="py-4 px-6 hidden md:table-cell">
                      <div className="text-[13px] font-semibold text-slate-600 flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 text-slate-400" />
                        {emp.email}
                      </div>
                    </td>
                    <td className="py-4 px-6 hidden lg:table-cell">
                      <span className="inline-flex items-center px-2.5 py-1 rounded bg-[#f1f5f9] text-[#475569] text-[11px] font-bold uppercase tracking-wider">
                        Membre
                      </span>
                    </td>
                    {!readOnly && (
                      <td className="py-4 px-6">
                        <div className="flex items-center justify-end gap-1">
                          <button 
                            onClick={() => handleEditClick({
                              id: emp.id,
                              nom: emp.name,
                              prenom: emp.prenom,
                              email: emp.email,
                              departement_id: emp.departement_id,
                              role_id: emp.role_id
                            })}
                            className="p-2 text-slate-400 hover:text-[#00236f] hover:bg-blue-50 rounded-lg transition-colors border border-transparent hover:border-blue-100"
                          >
                             <Edit2 className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => handleDelete(emp.id)}
                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-100"
                          >
                             <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
             </tbody>
          </table>
        </div>
      </div>

      {/* Modal Overlay via Portal */}
      {isModalOpen && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-[9999] flex items-start justify-center p-4 bg-slate-900/40 backdrop-blur-sm overflow-y-auto py-10">
          <div className="animate-in fade-in zoom-in-95 duration-200 w-full max-w-4xl relative mt-4 mb-8">
            <PersonnelForm 
              initialData={editingEmployee}
              departements={departements}
              roles={roles}
              onCancel={() => setIsModalOpen(false)}
              onSubmit={handleFormSubmit}
              serverErrors={formErrors}
            />
          </div>
        </div>,
        document.body
      )}

    </div>
  );
}
