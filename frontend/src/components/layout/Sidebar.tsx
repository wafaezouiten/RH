import { useState } from "react";
import {
  LayoutDashboard,
  CalendarDays,
  FileText,
  LogOut,
  Users,
  ClipboardCheck,
  Building,
  ClipboardList,
  FolderOpen,
  Briefcase
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";

export type UserRole = "employee" | "rh" | "admin" | "directeur" | "manager";

export const getRoleDetails = (role: UserRole) => {
  switch (role) {
    case "directeur": return { name: "Jean-Pierre Marc", title: "Directeur Opérationnel", initials: "JM" };
    case "rh": return { name: "Alice Dupont", title: "Ressources Humaines", initials: "AD" };
    case "admin": return { name: "Admin System", title: "Administrateur", initials: "AS" };
    case "manager": return { name: "Manager RH", title: "Responsable d'Équipe", initials: "MR" };
    case "employee":
    default: return { name: "Sarah Martin", title: "Employée", initials: "SM" };
  }
};


interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
}

const getNavItems = (role: UserRole): NavItem[] => {
  const baseItems: NavItem[] = [
    {
      id: "tableau-de-bord",
      label: "Tableau de Bord",
      icon: <LayoutDashboard className="w-[18px] h-[18px]" />,
    },
    {
      id: "mes-conges",
      label: "Mes Congés",
      icon: <CalendarDays className="w-[18px] h-[18px]" />,
    },
    {
      id: "mes-absences",
      label: "Mes Absences",
      icon: <ClipboardCheck className="w-[18px] h-[18px]" />,
    },
    {
      id: "mes-attestations",
      label: "Mes Attestations",
      icon: <FileText className="w-[18px] h-[18px]" />,
    },
  ];

  if (role === "directeur") {
    return [
      {
        id: "espace-direction",
        label: "Espace Direction",
        icon: <Briefcase className="w-[18px] h-[18px]" />,
      },
      {
        id: "personnel",
        label: "Dossiers Employés",
        icon: <Users className="w-[18px] h-[18px]" />,
      },
      {
        id: "gestion-conges",
        label: "Gestion des Congés",
        icon: <CalendarDays className="w-[18px] h-[18px]" />,
      },
      {
        id: "gestion-absences",
        label: "Gestion des Absences",
        icon: <ClipboardList className="w-[18px] h-[18px]" />,
      },
      {
        id: "gestion-documents",
        label: "Dossiers du Personnel",
        icon: <FolderOpen className="w-[18px] h-[18px]" />,
      },
    ];
  }

  if (role === "rh") {
    return [
      {
        id: "espace-rh",
        label: "Tableau de Bord",
        icon: <LayoutDashboard className="w-[18px] h-[18px]" />,
      },
      {
        id: "gestion-conges",
        label: "Gestion des Congés",
        icon: <CalendarDays className="w-[18px] h-[18px]" />,
      },
      {
        id: "gestion-absences",
        label: "Gestion des Absences",
        icon: <ClipboardList className="w-[18px] h-[18px]" />,
      },
      {
        id: "personnel",
        label: "Dossiers Employés",
        icon: <Users className="w-[18px] h-[18px]" />,
      },
      {
        id: "gestion-documents",
        label: "Gestion Documentaire",
        icon: <FolderOpen className="w-[18px] h-[18px]" />,
      },
    ];
  }
  if (role === "manager") {
    return [
      {
        id: "mon-equipe",
        label: "Tableau de Bord",
        icon: <LayoutDashboard className="w-[18px] h-[18px]" />,
      },
      {
        id: "mes-conges",
        label: "Mes Congés",
        icon: <CalendarDays className="w-[18px] h-[18px]" />,
      },
      {
        id: "mes-absences",
        label: "Mes Absences",
        icon: <ClipboardCheck className="w-[18px] h-[18px]" />,
      },
      {
        id: "mes-attestations",
        label: "Mes Attestations",
        icon: <FileText className="w-[18px] h-[18px]" />,
      },
    ];
  }

  return baseItems;
};


interface SidebarProps {
  activeItem: string;
  onNavigate: (id: string) => void;
  role?: UserRole;
  onLogout?: () => void;
  user?: any;
}

export function Sidebar({ activeItem, onNavigate, role = "employee", onLogout, user }: SidebarProps) {
  const navItems = getNavItems(role);
  const details = getRoleDetails(role);
  
  const displayName = user ? `${user.prenom} ${user.name}` : details.name;
  const initials = user ? `${user.prenom[0]}${user.name[0]}`.toUpperCase() : details.initials;

  return (
    <nav className="flex flex-col w-64 sticky top-0 h-screen overflow-y-auto items-start justify-between px-4 py-8 bg-slate-50 border-r border-slate-100 flex-shrink-0">
      <div className="flex flex-col w-full gap-0">
        <div className="flex flex-col items-start px-4 pb-8 self-stretch">
          <span className="flex items-center [font-family:'Inter',Helvetica] font-bold text-blue-900 text-lg tracking-[0.38px] leading-7">
            Système RH
          </span>
        </div>

        <div className="flex items-center gap-3 px-4 pb-10 self-stretch">
          <Avatar className="w-10 h-10 border-2 border-white shadow-[0px_12px_40px_#191c1e14,0px_4px_20px_#191c1e0a] flex-shrink-0">
            <AvatarFallback className="bg-blue-900 text-white text-sm font-bold">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="inline-flex flex-col items-start">
            <span className="[font-family:'Inter',Helvetica] font-bold text-blue-900 text-[15px] tracking-[0.38px] leading-[18.8px] whitespace-nowrap">
              {displayName}
            </span>
            <span className="[font-family:'Inter',Helvetica] font-normal text-slate-500 text-[11px] tracking-[0.38px] leading-4 whitespace-nowrap capitalize">
              {details.title}
            </span>
          </div>
        </div>


        <div className="flex flex-col items-start gap-1 flex-1 self-stretch w-full">
          {navItems.map((item) => {
            const isActive = activeItem === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`gap-3 pt-[11px] pb-3 px-4 rounded-lg flex items-center self-stretch w-full text-left cursor-pointer transition-colors ${
                  isActive
                    ? "bg-[#ffffff80] border-r-4 border-blue-900"
                    : "hover:bg-slate-100"
                }`}
              >
                <span className={isActive ? "text-blue-900" : "text-slate-400"}>
                  {item.icon}
                </span>
                <span
                  className={`[font-family:'Inter',Helvetica] text-[15px] tracking-[0.38px] leading-[22.5px] whitespace-nowrap ${
                    isActive
                      ? "font-bold text-blue-900"
                      : "font-normal text-slate-500"
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col items-start gap-1 pt-6 self-stretch w-full border-t border-slate-100">
        <button 
          onClick={() => onLogout ? onLogout() : onNavigate('login')}
          className="gap-3 pt-[11px] pb-3 px-4 rounded-lg flex items-center self-stretch w-full text-left cursor-pointer hover:bg-slate-100 transition-colors"
        >
          <LogOut className="w-[18px] h-[18px] text-slate-400" />
          <span className="[font-family:'Inter',Helvetica] font-normal text-slate-500 text-[15px] tracking-[0.38px] leading-[22.5px] whitespace-nowrap">
            Déconnexion
          </span>
        </button>
      </div>
    </nav>
  );
}
