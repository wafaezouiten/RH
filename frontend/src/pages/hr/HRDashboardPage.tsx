import React, { useState, useEffect } from 'react';
import api from '../../lib/axios';
import { 
  Users, 
  CalendarX, 
  TrendingUp, 
  TrendingDown,
  UserPlus,
  CalendarPlus,
  UploadCloud,
  CheckCircle,
  FileBadge
} from 'lucide-react';

const getRelativeTime = (dateString: string) => {
  if (!dateString) return '';
  const d = new Date(dateString);
  const now = new Date();
  const diffInHours = Math.floor((now.getTime() - d.getTime()) / (1000 * 60 * 60));
  if (diffInHours === 0) return "À l'instant";
  if (diffInHours < 24) return `Il y a ${diffInHours} heure${diffInHours > 1 ? 's' : ''}`;
  if (diffInHours < 48) return "Hier";
  const diffInDays = Math.floor(diffInHours / 24);
  return `Il y a ${diffInDays} jour${diffInDays > 1 ? 's' : ''}`;
};

interface HRDashboardProps {
  onNavigate?: (id: string) => void;
}

export function HRDashboardPage({ onNavigate }: HRDashboardProps) {
  const [stats, setStats] = useState({
    total_employees: 0,
    on_leave_today: 0,
    pending_attestations: 0
  });
  const [attestations, setAttestations] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      const response = await api.get('/rh/dashboard');
      const apiData = response.data;
      setStats(apiData.stats);
      
      const mappedAttestations = apiData.attestations.map((item: any) => ({
        id: item.id,
        userId: item.utilisateur_id,
        type: item.type,
        employeeName: `${item.user?.prenom || ''} ${item.user?.name || ''}`.trim() || 'Employé',
        role: item.user?.role?.name || 'Collaborateur',
        time: getRelativeTime(item.created_at),
        urgent: (item.type || '').toLowerCase().includes('salaire'), // Just a mock urgent rule
        avatar: "https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=100" // Hardcoded avatar for now
      }));
      setAttestations(mappedAttestations);
    } catch (err) {
      console.error("Failed to load HR dashboard data", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleApprove = (item: any) => {
    sessionStorage.setItem('pending_attestation_upload', JSON.stringify({
      attestationId: item.id,
      userId: item.userId,
      type: item.type,
      title: `${item.type} - ${item.employeeName}`
    }));
    if (onNavigate) {
      onNavigate('gestion-documents');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#f8fafc]">
        <div className="w-8 h-8 border-4 border-[#00236f]/20 border-t-[#00236f] rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 font-sans min-h-screen bg-[#f8fafc]">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-[32px] font-semibold text-[#00236f] tracking-tight leading-tight">
            Espace Ressources Humaines
          </h1>
          <p className="text-[15px] font-medium text-slate-600 mt-2">
            Vue Globale
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Effectif Total */}
        <div className="bg-white rounded-2xl p-6 shadow-[0_2px_10px_rgb(0,0,0,0.04)] border border-slate-100 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
              <Users className="w-5 h-5 text-blue-600" />
            </div>
            <div className="flex items-center gap-1 px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-lg text-[12px] font-bold">
              <TrendingUp className="w-3.5 h-3.5" />
              +0%
            </div>
          </div>
          <div className="mt-8">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Effectif Total</p>
            <div className="flex items-baseline gap-2">
              <span className="text-[40px] font-semibold text-[#00236f] leading-none">{stats.total_employees}</span>
            </div>
          </div>
        </div>

        {/* Absences du jour */}
        <div className="bg-white rounded-2xl p-6 shadow-[0_2px_10px_rgb(0,0,0,0.04)] border border-slate-100 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center">
              <CalendarX className="w-5 h-5 text-emerald-600" />
            </div>
            <div className="flex items-center gap-1 px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-lg text-[12px] font-bold">
              <TrendingDown className="w-3.5 h-3.5 text-emerald-600" />
              -0%
            </div>
          </div>
          <div className="mt-8">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Absences du Jour</p>
            <div className="flex items-baseline gap-2">
              <span className="text-[40px] font-semibold text-[#00236f] leading-none">{stats.on_leave_today}</span>
            </div>
          </div>
        </div>

        {/* Attestations en attente */}
        <div className="bg-white rounded-2xl p-6 shadow-[0_2px_10px_rgb(0,0,0,0.04)] border border-slate-100 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div className="w-10 h-10 rounded-lg bg-[#fff7ed] flex items-center justify-center">
              <FileBadge className="w-5 h-5 text-orange-600" />
            </div>
            <div className="flex items-center gap-1 px-2.5 py-1 bg-orange-50 text-orange-700 rounded-lg text-[12px] font-bold">
              <TrendingUp className="w-3.5 h-3.5" />
              +{stats.pending_attestations}
            </div>
          </div>
          <div className="mt-8">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Attestations en Attente</p>
            <div className="flex items-baseline gap-2">
              <span className="text-[40px] font-semibold text-[#00236f] leading-none">{stats.pending_attestations}</span>
            </div>
          </div>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Attestations Feed Column */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between pb-2">
            <h2 className="text-[18px] font-bold text-[#00236f]">Attestations en attente</h2>
            <button 
              onClick={() => onNavigate && onNavigate('gestion-documents')}
              className="text-[13px] font-bold text-[#00236f] bg-white px-4 py-2 rounded-lg border border-slate-200 shadow-sm hover:bg-slate-50 transition-colors"
            >
              Voir tout
            </button>
          </div>
          
          <div className="bg-white rounded-2xl shadow-[0_2px_10px_rgb(0,0,0,0.03)] border border-slate-100 divide-y divide-slate-100">
            {attestations.length > 0 ? (
              attestations.map((item) => (
                <div key={item.id} className="p-5 flex items-center justify-between hover:bg-slate-50/50 transition-colors group">
                  <div className="flex items-center gap-5">
                    <div className="relative">
                      <img src={item.avatar} alt={item.employeeName} className="w-12 h-12 rounded-full object-cover bg-slate-100" />
                      {item.urgent && (
                        <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-red-500 border-2 border-white rounded-full"></span>
                      )}
                    </div>
                    <div>
                      <h4 className="text-[15px] font-bold text-[#00236f] flex items-center gap-2">
                        {item.type}
                        {item.urgent && (
                          <span className="px-2 py-0.5 rounded bg-red-50 text-red-600 text-[10px] uppercase font-bold tracking-wider">Urgent</span>
                        )}
                      </h4>
                      <p className="text-[13px] font-medium text-slate-500 mt-1">
                        <span className="text-slate-800 font-bold">{item.employeeName}</span> • {item.role}
                      </p>
                      <p className="text-[11px] font-bold text-slate-400 mt-1 uppercase tracking-widest flex items-center gap-1">
                        {item.time}
                      </p>
                    </div>
                  </div>
                  <button onClick={() => handleApprove(item)} className="px-5 py-2.5 bg-white text-[#00236f] border border-slate-200 hover:border-[#00236f] hover:bg-[#00236f] hover:text-white rounded-xl text-[13px] font-bold transition-all shadow-sm flex items-center gap-2">
                    <CheckCircle className="w-[18px] h-[18px]" />
                    Générer & Livrer
                  </button>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-slate-500 font-medium">
                Aucune attestation en attente.
              </div>
            )}
          </div>
        </div>

        {/* Actions Rapides Column */}
        <div className="lg:col-span-1 space-y-4">
          <div className="pb-2">
            <h2 className="text-[18px] font-bold text-[#00236f]">Actions Rapides</h2>
          </div>
          
          <div className="grid grid-cols-1 gap-4">
            <button 
              onClick={() => onNavigate && onNavigate('personnel')}
              className="flex items-center gap-5 p-5 bg-[#00236f] text-white hover:bg-[#00174a] transition-all rounded-2xl shadow-lg border border-transparent group"
            >
              <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                <UserPlus className="w-6 h-6 text-blue-100" />
              </div>
              <span className="text-[15px] font-bold text-left leading-tight">Ajouter un<br/>employé</span>
            </button>
            
            <button 
              onClick={() => onNavigate && onNavigate('gestion-absences')}
              className="flex items-center gap-5 p-5 bg-white text-slate-700 hover:border-[#00236f] transition-all rounded-2xl shadow-[0_2px_10px_rgb(0,0,0,0.03)] border border-slate-200 group"
            >
              <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center group-hover:scale-110 transition-transform">
                <CalendarPlus className="w-6 h-6 text-[#00236f]" />
              </div>
              <span className="text-[15px] font-bold text-left leading-tight">Déclarer une<br/>absence</span>
            </button>

            <button 
              onClick={() => onNavigate && onNavigate('gestion-documents')}
              className="flex items-center gap-5 p-5 bg-white text-slate-700 hover:border-[#00236f] transition-all rounded-2xl shadow-[0_2px_10px_rgb(0,0,0,0.03)] border border-slate-200 group"
            >
              <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center group-hover:scale-110 transition-transform">
                <UploadCloud className="w-6 h-6 text-[#00236f]" />
              </div>
              <span className="text-[15px] font-bold text-left leading-tight">Uploader un<br/>document</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
