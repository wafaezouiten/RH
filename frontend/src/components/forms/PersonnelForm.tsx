import React, { useState } from 'react';
import { FileText, Image as ImageIcon, Trash2, X } from 'lucide-react';

export interface PersonnelFormData {
  nom: string;
  prenom: string;
  email: string;
  password?: string;
  departement_id: string;
  role_id: string;
}

interface PersonnelFormProps {
  initialData?: Partial<PersonnelFormData>;
  departements?: any[];
  roles?: any[];
  onSubmit?: (data: PersonnelFormData) => void;
  onCancel?: () => void;
  serverErrors?: Record<string, string[]> | null;
}

export function PersonnelForm({ 
  initialData, 
  departements = [], 
  roles = [], 
  onSubmit, 
  onCancel,
  serverErrors = null
}: PersonnelFormProps) {
  const [formData, setFormData] = useState<PersonnelFormData>({
    nom: initialData?.nom || '',
    prenom: initialData?.prenom || '',
    email: initialData?.email || '',
    password: '',
    departement_id: initialData?.departement_id || '',
    role_id: initialData?.role_id || '',
  });

  const isEditing = !!initialData;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSubmit) {
      onSubmit(formData);
    } else {
      console.log('Form submitted with data:', formData);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden w-full max-w-4xl mx-auto">
      <div className="border-b border-slate-100 bg-slate-50/50 px-8 py-6 flex justify-between items-start">
        <div>
          <h2 className="text-lg font-semibold text-[#00236f]">{isEditing ? 'Modifier un employé' : 'Ajouter un employé'}</h2>
          <p className="text-[13px] text-slate-500 mt-1">{isEditing ? 'Mettez à jour les informations de cet employé.' : 'Renseignez les informations du nouvel employé pour l\'ajouter au système.'}</p>
        </div>
        <button type="button" onClick={onCancel} className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-200 rounded-full transition-colors">
          <X className="w-5 h-5" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="px-8 py-8 space-y-10">
        
        {/* Informations générales */}
        <div>
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-5 pb-2 border-b border-slate-100">
            Informations Générales
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label htmlFor="prenom" className="block text-[13px] font-medium text-slate-700">
                Prénom <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="prenom"
                name="prenom"
                value={formData.prenom}
                onChange={handleChange}
                required
                className={`w-full px-4 py-2.5 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00236f]/20 focus:border-[#00236f] transition-colors ${serverErrors?.prenom ? 'border-red-500 bg-red-50/10' : 'border-slate-200'}`}
                placeholder="Ex: Jean"
              />
              {serverErrors?.prenom && (
                <p className="text-xs text-red-600 mt-1 font-semibold">{serverErrors.prenom[0]}</p>
              )}
            </div>
            
            <div className="space-y-2">
              <label htmlFor="nom" className="block text-[13px] font-medium text-slate-700">
                Nom <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="nom"
                name="nom"
                value={formData.nom}
                onChange={handleChange}
                required
                className={`w-full px-4 py-2.5 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00236f]/20 focus:border-[#00236f] transition-colors ${serverErrors?.nom || serverErrors?.name ? 'border-red-500 bg-red-50/10' : 'border-slate-200'}`}
                placeholder="Ex: Dupont"
              />
              {(serverErrors?.nom || serverErrors?.name) && (
                <p className="text-xs text-red-600 mt-1 font-semibold">{(serverErrors.nom || serverErrors.name)[0]}</p>
              )}
            </div>

            <div className="space-y-2">
              <label htmlFor="email" className="block text-[13px] font-medium text-slate-700">
                Email <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className={`w-full px-4 py-2.5 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00236f]/20 focus:border-[#00236f] transition-colors ${serverErrors?.email ? 'border-red-500 bg-red-50/10' : 'border-slate-200'}`}
                placeholder="Ex: jean.dupont@elan.com"
              />
              {serverErrors?.email && (
                <p className="text-xs text-red-600 mt-1 font-semibold">{serverErrors.email[0]}</p>
              )}
            </div>

            {!isEditing && (
              <div className="space-y-2">
                <label htmlFor="password" className="block text-[13px] font-medium text-slate-700">
                  Mot de passe <span className="text-red-500">*</span>
                </label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  className={`w-full px-4 py-2.5 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00236f]/20 focus:border-[#00236f] transition-colors ${serverErrors?.password ? 'border-red-500 bg-red-50/10' : 'border-slate-200'}`}
                  placeholder="********"
                />
                {serverErrors?.password && (
                  <p className="text-xs text-red-600 mt-1 font-semibold">{serverErrors.password[0]}</p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Détails du poste */}
        <div>
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-5 pb-2 border-b border-slate-100">
            Détails du Poste
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label htmlFor="departement_id" className="block text-[13px] font-medium text-slate-700">
                Département <span className="text-red-500">*</span>
              </label>
              <select
                id="departement_id"
                name="departement_id"
                value={formData.departement_id}
                onChange={handleChange}
                required
                className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00236f]/20 focus:border-[#00236f] transition-colors bg-white"
              >
                <option value="" disabled>Sélectionner un département</option>
                {departements.map(d => (
                  <option key={d.id} value={d.id}>{d.nom}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label htmlFor="role_id" className="block text-[13px] font-medium text-slate-700">
                Rôle <span className="text-red-500">*</span>
              </label>
              <select
                id="role_id"
                name="role_id"
                value={formData.role_id}
                onChange={handleChange}
                required
                className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00236f]/20 focus:border-[#00236f] transition-colors bg-white"
              >
                <option value="" disabled>Sélectionner un rôle</option>
                {roles.map(r => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-6 border-t border-slate-100">
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2.5 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:text-slate-800 transition-colors shadow-sm"
          >
            Annuler
          </button>
          <button
            type="submit"
            className="px-5 py-2.5 text-sm font-medium text-white bg-[#00236f] hover:bg-[#00174a] rounded-lg transition-colors shadow-sm"
          >
            Sauvegarder
          </button>
        </div>

      </form>
    </div>
  );
}
