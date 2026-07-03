import React, { useState, useEffect, useRef } from 'react';
import { UploadCloud, Search, Eye, Download, Trash2, FileText, ChevronDown, Check, X } from 'lucide-react';
import api from '../../lib/axios';

export function DocumentsHrPage({ readOnly = false }: { readOnly?: boolean }) {
  const [documents, setDocuments] = useState<any[]>([]);
  const [attestations, setAttestations] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [pendingAttestationId, setPendingAttestationId] = useState<string | null>(null);
  
  const [toast, setToast] = useState<{message: string, type: 'success'|'info'|'error'} | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchData = async () => {
    try {
      const [empRes, docsRes, attRes] = await Promise.all([
        api.get('/rh/employees?all=true'),
        api.get('/rh/documents'),
        api.get('/rh/attestations')
      ]);
      setEmployees(empRes.data);
      setDocuments(docsRes.data.data ? docsRes.data.data : docsRes.data);
      
      const attData = attRes.data.data;
      setAttestations(attData?.data ? attData.data : attData || []);
    } catch (error) {
      console.error("Erreur lors de la récupération des données", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (employees.length > 0) {
      const pendingStr = sessionStorage.getItem('pending_attestation_upload');
      if (pendingStr) {
        try {
          const pending = JSON.parse(pendingStr);
          setEmployeeId(pending.userId.toString());
          setTitle(pending.title || '');
          setPendingAttestationId(pending.attestationId.toString());
          
          showToast(`Formulaire pré-rempli pour la demande de ${pending.title}. Veuillez uploader le fichier.`, 'info');
          window.scrollTo({ top: 0, behavior: 'smooth' });
          sessionStorage.removeItem('pending_attestation_upload');
        } catch (e) {
          console.error(e);
        }
      }
    }
  }, [employees]);

  const showToast = (message: string, type: 'success'|'info'|'error' = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setSelectedFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      showToast("Veuillez sélectionner un fichier.", "error");
      return;
    }
    if (!title || !employeeId) {
      showToast("Veuillez remplir tous les champs.", "error");
      return;
    }

    const formData = new FormData();
    formData.append('file', selectedFile);
    formData.append('name', title);
    formData.append('utilisateur_id', employeeId);

    try {
      const uploadRes = await api.post('/rh/documents', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      // Fulfill pending attestation if applicable
      if (pendingAttestationId && uploadRes.data?.document?.id) {
        try {
          await api.put(`/rh/attestations/${pendingAttestationId}/approve`, {
            document_id: uploadRes.data.document.id
          });
          setPendingAttestationId(null);
        } catch (e) {
          console.error("Erreur lors de l'approbation de l'attestation", e);
        }
      }

      showToast("Document uploadé avec succès.", "success");
      
      setSelectedFile(null);
      setTitle('');
      setEmployeeId('');
      if (fileInputRef.current) fileInputRef.current.value = '';
      
      fetchData();
    } catch (error) {
      console.error("Erreur lors de l'upload", error);
      showToast("Erreur lors de l'upload du document.", "error");
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer ce document ?")) return;
    try {
      await api.delete(`/rh/documents/${id}`);
      showToast("Document supprimé avec succès.", "success");
      fetchData();
    } catch (error) {
      console.error("Erreur suppression", error);
      showToast("Erreur lors de la suppression.", "error");
    }
  };

  const handleDeliver = (att: any) => {
    setEmployeeId(att.utilisateur_id.toString());
    setTitle(`${att.type} - ${att.user?.prenom} ${att.user?.name}`);
    setPendingAttestationId(att.id.toString());
    
    showToast(`Formulaire pré-rempli. Veuillez uploader le document pour la demande de ${att.user?.prenom}.`, 'info');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReject = async (id: number) => {
    if (!window.confirm("Êtes-vous sûr de vouloir rejeter cette demande ?")) return;
    try {
      await api.put(`/rh/attestations/${id}/reject`);
      showToast("Demande rejetée.", "success");
      fetchData();
    } catch (error) {
      console.error("Erreur", error);
      showToast("Erreur lors du rejet.", "error");
    }
  };

  const handleDownload = async (id: number, filename: string) => {
    try {
      const res = await api.get(`/rh/documents/${id}/download`, { responseType: 'blob' });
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

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8 font-sans min-h-screen bg-[#f8fafc]">

      {/* Toast Notification */}
      {toast && (
        <div className={`fixed bottom-6 right-6 px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 z-50 text-[14px] font-semibold animate-in slide-in-from-bottom-5 fade-in duration-300 ${toast.type === 'success' ? 'bg-[#006f4e]' : toast.type === 'error' ? 'bg-red-600' : 'bg-[#00236f]'} text-white`}>
           <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center">
             <span className="text-[10px]">{toast.type === 'error' ? '!' : '✓'}</span>
           </div>
           {toast.message}
        </div>
      )}
      
      {/* Header Area */}
      <div>
        <h1 className="text-[32px] font-semibold text-[#00236f] tracking-tight leading-tight">
          Dossiers du Personnel
        </h1>
        <p className="text-[15px] font-medium text-slate-600 mt-2">
          Gérez, ajoutez et consultez les documents de vos employés.
        </p>
      </div>

      {/* Upload Zone */}
      {!readOnly && (
        <div className="bg-white rounded-2xl p-6 shadow-[0_2px_10px_rgb(0,0,0,0.04)] border border-slate-100 flex flex-col gap-6">
          
          {/* Drag and drop area */}
          <div 
            className={`relative border-2 border-dashed rounded-xl p-10 flex flex-col items-center justify-center text-center transition-colors ${dragActive ? 'border-[#00236f] bg-blue-50/50' : 'border-slate-300 hover:border-[#00236f] hover:bg-slate-50'}`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mb-4 shadow-[0_4px_20px_rgb(0,0,0,0.05)]">
              <UploadCloud className="w-8 h-8" />
            </div>
            <h3 className="text-[18px] font-semibold text-[#00236f] mb-2">
              {selectedFile ? selectedFile.name : "Cliquez pour uploader ou glissez le fichier ici"}
            </h3>
            <p className="text-[13px] text-slate-500 font-medium">SVG, PNG, JPG ou PDF (max. 10MB)</p>
            <input 
              type="file" 
              ref={fileInputRef}
              onChange={handleFileChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
            />
          </div>

          {/* Input fields */}
          <div className="flex flex-col md:flex-row gap-5">
             <div className="flex-1 space-y-2">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Titre du document</label>
                <input 
                  type="text" 
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ex: Contrat de travail 2026" 
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-[14px] text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#00236f]/20 font-medium placeholder:text-slate-400/80 transition-shadow"
                />
             </div>
             
             <div className="flex-1 space-y-2">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Assigner à l'employé</label>
                <div className="relative">
                  <select 
                    value={employeeId}
                    onChange={(e) => setEmployeeId(e.target.value)}
                    className="w-full appearance-none px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-[14px] text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#00236f]/20 font-medium cursor-pointer transition-shadow"
                  >
                    <option value="" disabled>Sélectionner un employé...</option>
                    {employees.map((emp) => (
                      <option key={emp.id} value={emp.id}>{emp.prenom} {emp.name}</option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
             </div>

             <div className="flex items-end">
                <button 
                  onClick={handleUpload}
                  className="h-[46px] px-8 bg-[#00236f] hover:bg-[#00174a] text-white font-semibold rounded-xl text-[14px] transition-colors shadow-md w-full md:w-auto mt-2 md:mt-0"
                >
                  Uploader
                </button>
             </div>
          </div>
        </div>
      )}

      {/* Demandes d'attestations */}
      <div className="bg-white rounded-2xl shadow-[0_2px_10px_rgb(0,0,0,0.04)] border border-slate-100 overflow-hidden mb-8">
         <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-[16px] font-bold text-[#00236f] flex items-center gap-2">
              <FileText className="w-5 h-5 text-orange-500" />
              Demandes d'attestations
            </h2>
         </div>
         <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
                <thead>
                    <tr className="bg-slate-50/50 border-b border-slate-100">
                        <th className="py-4 px-6 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Type d'attestation</th>
                        <th className="py-4 px-6 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Employé</th>
                        <th className="py-4 px-6 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Date demande</th>
                        <th className="py-4 px-6 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Statut</th>
                        {!readOnly && <th className="py-4 px-6 text-[11px] font-bold text-slate-400 uppercase tracking-widest text-right">Actions</th>}
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {isLoading ? (
                      <tr><td colSpan={5} className="py-6 text-center text-slate-500">Chargement...</td></tr>
                    ) : attestations.length === 0 ? (
                      <tr><td colSpan={5} className="py-6 text-center text-slate-500">Aucune demande trouvée.</td></tr>
                    ) : attestations.map((att) => (
                        <tr key={att.id} className="hover:bg-slate-50/50 transition-colors group">
                            <td className="py-4 px-6">
                                <div className="text-[14px] font-semibold text-[#00236f]">{att.type}</div>
                            </td>
                            <td className="py-4 px-6">
                                <div>
                                   <div className="text-[14px] font-semibold text-slate-700">{att.user?.prenom} {att.user?.name}</div>
                                   <div className="text-[12px] text-slate-500">{att.user?.email}</div>
                                </div>
                            </td>
                            <td className="py-4 px-6">
                                <span className="text-[13px] font-semibold text-slate-600">{formatDate(att.created_at)}</span>
                            </td>
                            <td className="py-4 px-6">
                                <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider ${att.statut === 'en_attente' ? 'bg-orange-100 text-orange-700' : att.statut === 'livré' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                                  {att.statut === 'en_attente' ? 'En attente' : att.statut}
                                </span>
                            </td>
                            {!readOnly && (
                              <td className="py-4 px-6">
                                  {att.statut === 'en_attente' && (
                                    <div className="flex items-center justify-end gap-2">
                                        <button 
                                          onClick={() => handleDeliver(att)}
                                          title="Préparer le document" 
                                          className="p-2.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                                        >
                                            <Check className="w-4 h-4" />
                                        </button>
                                        <button 
                                          onClick={() => handleReject(att.id)}
                                          title="Rejeter" 
                                          className="p-2.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                        >
                                            <X className="w-4 h-4" />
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

      {/* Recents table */}
      <div className="bg-white rounded-2xl shadow-[0_2px_10px_rgb(0,0,0,0.04)] border border-slate-100 overflow-hidden">
         <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-[16px] font-bold text-[#00236f] flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-500" />
              Derniers documents ajoutés
            </h2>
         </div>
         <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
                <thead>
                    <tr className="bg-slate-50/50 border-b border-slate-100">
                        <th className="py-4 px-6 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Titre du document</th>
                        <th className="py-4 px-6 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Propriétaire</th>
                        <th className="py-4 px-6 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Date d'ajout</th>
                        <th className="py-4 px-6 text-[11px] font-bold text-slate-400 uppercase tracking-widest text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {isLoading ? (
                      <tr><td colSpan={4} className="py-6 text-center text-slate-500">Chargement...</td></tr>
                    ) : documents.length === 0 ? (
                      <tr><td colSpan={4} className="py-6 text-center text-slate-500">Aucun document trouvé.</td></tr>
                    ) : documents.map((doc) => (
                        <tr key={doc.id} className="hover:bg-slate-50/50 transition-colors group">
                            <td className="py-4 px-6">
                               <div className="flex items-center gap-3">
                                  <div className="w-10 h-10 rounded-lg bg-blue-50/80 text-blue-600 flex items-center justify-center shrink-0">
                                      <FileText className="w-5 h-5" />
                                  </div>
                                  <div>
                                      <div className="text-[14px] font-semibold text-[#00236f] group-hover:text-blue-700 transition-colors cursor-pointer">
                                        {doc.name}
                                      </div>
                                      <div className="text-[12px] text-slate-400 font-medium">{doc.type_document?.name || 'Document'}</div>
                                  </div>
                               </div>
                            </td>
                            <td className="py-4 px-6">
                                <div>
                                   <div className="text-[14px] font-semibold text-slate-700">{doc.user?.prenom} {doc.user?.name}</div>
                                   <div className="text-[12px] text-slate-500">{doc.user?.email}</div>
                                </div>
                            </td>
                            <td className="py-4 px-6">
                                <span className="text-[13px] font-semibold text-slate-600">{formatDate(doc.created_at)}</span>
                            </td>
                            <td className="py-4 px-6">
                                <div className="flex items-center justify-end gap-2">
                                    <button 
                                      onClick={() => handleDownload(doc.id, doc.name)}
                                      title="Télécharger" 
                                      className="p-2.5 text-slate-400 hover:text-[#00236f] hover:bg-slate-100 rounded-lg transition-colors"
                                    >
                                        <Download className="w-4 h-4" />
                                    </button>
                                    {!readOnly && (
                                      <button 
                                        onClick={() => handleDelete(doc.id)}
                                        title="Supprimer" 
                                        className="p-2.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                      >
                                          <Trash2 className="w-4 h-4" />
                                      </button>
                                    )}
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
         </div>
      </div>
      
    </div>
  );
}
