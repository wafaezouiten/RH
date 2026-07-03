import React, { useState, useEffect } from 'react';
import { 
  Users, 
  TrendingUp, 
  TrendingDown, 
  Calendar, 
  UserPlus, 
  Plus, 
  Minus 
} from 'lucide-react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as RechartsTooltip 
} from 'recharts';
import api from '../../lib/axios';

const COLORS = ['#00236f', '#8b4513', '#107c41', '#6b7280', '#eab308'];

export function ExecutiveDashboardPage() {
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get('/admin/dashboard');
        setData(res.data.dashboard);
      } catch (error) {
        console.error("Error fetching executive dashboard data", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#f8fafc]">
        <div className="w-8 h-8 border-4 border-[#00236f]/20 border-t-[#00236f] rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#f8fafc] text-center p-8">
        <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center mb-6">
          <svg className="w-8 h-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h2 className="text-xl font-bold text-slate-800 mb-2">Accès Non Autorisé</h2>
        <p className="text-slate-500 max-w-md mb-8">
          Vous devez être connecté avec un compte Administrateur pour consulter ces statistiques. 
          Veuillez vous déconnecter et vous connecter avec l'email <strong>admin@elan.com</strong>.
        </p>
      </div>
    );
  }

  const { kpis, charts, recent_hires } = data;

  return (
    <div className="p-8 max-w-[1400px] mx-auto space-y-8 font-sans min-h-screen bg-[#f8fafc]">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-[32px] font-semibold text-[#00236f] tracking-tight leading-tight">
            Vue d'ensemble - Direction
          </h1>
          <p className="text-[15px] font-medium text-slate-600 mt-2">
            Analyse stratégique des ressources humaines en temps réel.
          </p>
        </div>
        

      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Effectif Total */}
        <div className="bg-white rounded-2xl p-6 shadow-[0_2px_10px_rgb(0,0,0,0.04)] border border-slate-100 flex flex-col justify-between relative overflow-hidden group">
          <div className="flex justify-between items-start z-10 relative">
            <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
              <Users className="w-5 h-5 text-blue-600" />
            </div>
          </div>
          <div className="mt-8 z-10 relative">
            <p className="text-[12px] font-bold text-slate-500 mb-1">Effectif Total</p>
            <div className="text-[36px] font-semibold text-[#00236f] leading-none">{kpis.total_employees}</div>
          </div>
          <Users className="w-24 h-24 text-slate-50 absolute -bottom-4 -right-4 transform group-hover:scale-110 transition-transform duration-500" />
        </div>

        {/* absentéisme */}
        <div className="bg-white rounded-2xl p-6 shadow-[0_2px_10px_rgb(0,0,0,0.04)] border border-slate-100 flex flex-col justify-between relative overflow-hidden group">
          <div className="flex justify-between items-start z-10 relative">
            <div className="w-10 h-10 rounded-lg bg-orange-50 flex items-center justify-center">
              <TrendingDown className="w-5 h-5 text-orange-600" />
            </div>
          </div>
          <div className="mt-8 z-10 relative">
            <p className="text-[12px] font-bold text-slate-500 mb-1">Taux d'Absentéisme (ce mois)</p>
            <div className="text-[36px] font-semibold text-[#00236f] leading-none">{kpis.absenteeism_rate}%</div>
          </div>
        </div>

        {/* Congés */}
        <div className="bg-white rounded-2xl p-6 shadow-[0_2px_10px_rgb(0,0,0,0.04)] border border-slate-100 flex flex-col justify-between relative overflow-hidden group">
          <div className="flex justify-between items-start z-10 relative">
            <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center">
              <Calendar className="w-5 h-5 text-emerald-600" />
            </div>
          </div>
          <div className="mt-8 z-10 relative">
            <p className="text-[12px] font-bold text-slate-500 mb-1">Congés en cours</p>
            <div className="text-[36px] font-semibold text-[#00236f] leading-none">{kpis.active_leaves}</div>
          </div>
        </div>

        {/* Recrues */}
        <div className="bg-white rounded-2xl p-6 shadow-[0_2px_10px_rgb(0,0,0,0.04)] border border-slate-100 flex flex-col justify-between relative overflow-hidden group">
          <div className="flex justify-between items-start z-10 relative">
            <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center">
              <UserPlus className="w-5 h-5 text-purple-600" />
            </div>
          </div>
          <div className="mt-8 z-10 relative">
            <p className="text-[12px] font-bold text-slate-500 mb-1">Nouvelles Recrues (ce mois)</p>
            <div className="text-[36px] font-semibold text-[#00236f] leading-none">{kpis.new_hires}</div>
          </div>
        </div>

      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Doughnut Chart */}
        <div className="bg-white rounded-2xl p-8 shadow-[0_2px_10px_rgb(0,0,0,0.04)] border border-slate-100 flex flex-col lg:col-span-1">
            <h2 className="text-[18px] font-bold text-[#00236f] leading-snug mb-8 max-w-[200px]">
                Répartition des congés par type
            </h2>
            <div className="flex-1 flex flex-col items-center justify-center relative">
                {charts.leave_distribution.length > 0 ? (
                  <>
                    <div className="relative w-48 h-48 mb-8">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={charts.leave_distribution}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="value"
                            stroke="none"
                          >
                            {charts.leave_distribution.map((entry: any, index: number) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <RechartsTooltip />
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                          <span className="text-[28px] font-bold text-[#00236f] leading-none">
                            {charts.leave_distribution.reduce((acc: number, curr: any) => acc + curr.value, 0)}
                          </span>
                          <span className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-widest">Total</span>
                      </div>
                    </div>

                    <div className="w-full space-y-4">
                      {charts.leave_distribution.map((item: any, idx: number) => (
                        <div key={idx} className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                                <span className="text-[14px] font-medium text-slate-700">{item.name}</span>
                            </div>
                            <span className="text-[14px] font-bold text-[#00236f]">{item.value}</span>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="text-slate-400 text-sm font-medium">Aucune donnée disponible</div>
                )}
            </div>
        </div>

        {/* Bar Chart */}
        <div className="bg-white rounded-2xl p-8 shadow-[0_2px_10px_rgb(0,0,0,0.04)] border border-slate-100 flex flex-col lg:col-span-2">
           <div className="flex items-center justify-between mb-8">
              <h2 className="text-[18px] font-bold text-[#00236f]">Évolution des absences (6 derniers mois)</h2>
           </div>

           <div className="flex-1 w-full h-64">
             <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.absence_evolution}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#94a3b8', fontWeight: 600 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#94a3b8' }} dx={-10} />
                  <RechartsTooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Bar dataKey="absences" fill="#00236f" radius={[4, 4, 0, 0]} barSize={40} />
                </BarChart>
             </ResponsiveContainer>
           </div>
        </div>

      </div>

      {/* Table Row */}
      <div className="bg-white rounded-2xl shadow-[0_2px_10px_rgb(0,0,0,0.04)] border border-slate-100 overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-[16px] font-bold text-[#00236f]">Dernières entrées</h2>
        </div>
        <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[700px]">
                <thead>
                    <tr className="bg-slate-50/50 border-b border-slate-100">
                        <th className="py-4 px-6 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Employé</th>
                        <th className="py-4 px-6 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Rôle</th>
                        <th className="py-4 px-6 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Département</th>
                        <th className="py-4 px-6 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Date d'arrivée</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {recent_hires.map((hire: any) => (
                        <tr key={hire.id} className="hover:bg-slate-50/50 transition-colors">
                            <td className="py-4 px-6">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-500 font-bold text-sm shadow-sm">
                                      {hire.prenom?.charAt(0) || ''}{hire.name?.charAt(0) || ''}
                                    </div>
                                    <div>
                                        <div className="text-[14px] font-bold text-[#00236f]">{hire.prenom} {hire.name}</div>
                                        <div className="text-[12px] text-slate-500 font-medium">{hire.email}</div>
                                    </div>
                                </div>
                            </td>
                            <td className="py-4 px-6 text-[14px] font-medium text-slate-700">
                                {hire.role?.name || 'Non défini'}
                            </td>
                            <td className="py-4 px-6 text-[14px] font-medium text-slate-700">
                                {hire.departement?.nom || 'Non défini'}
                            </td>
                            <td className="py-4 px-6 text-[14px] text-slate-600 font-medium">
                                {new Date(hire.created_at).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' })}
                            </td>
                        </tr>
                    ))}
                    {recent_hires.length === 0 && (
                        <tr>
                            <td colSpan={4} className="py-8 text-center text-slate-500 font-medium">Aucune donnée trouvée.</td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
      </div>

    </div>
  );
}
