import { useState } from "react";
import { Sidebar, UserRole } from "./components/layout/Sidebar";
import { Header } from "./components/layout/Header";
import { CongesPage } from "./pages/employee/CongesPage";
import { MesAbsencesPage } from "./pages/employee/MesAbsencesPage";
import { PersonnelPage } from "./pages/hr/PersonnelPage";
import { LoginPage } from "./pages/auth/LoginPage";
import { EmployeeDashboard } from "./pages/employee/EmployeeDashboard";
import { ManagerDashboard } from "./pages/directeur/ManagerDashboard";
import { AttestationsPage } from "./pages/employee/AttestationsPage";
import { HRDashboardPage } from "./pages/hr/HRDashboardPage";
import { CongesHrPage } from "./pages/hr/CongesHrPage";
import { AbsencesHrPage } from "./pages/hr/AbsencesHrPage";
import { DocumentsHrPage } from "./pages/hr/DocumentsHrPage";
import { ExecutiveDashboardPage } from "./pages/directeur/ExecutiveDashboardPage";
import { TermsAndConditionsPage } from "./pages/TermsAndConditionsPage";

const breadcrumbMap: Record<string, string> = {
  "tableau-de-bord": "Tableau de Bord",
  "mes-conges": "Mes Congés",
  "mes-absences": "Mes Absences",
  "mes-attestations": "Mes Attestations",
  "personnel": "Personnel",
  "espace-rh": "Tableau de Bord",
  "gestion-conges": "Gestion des Congés",
  "gestion-absences": "Gestion des Absences",
  "gestion-documents": "Dossiers du Personnel",
  "espace-direction": "Vue d'ensemble - Direction",
  "mon-equipe": "Tableau de Bord",
};

function App() {
  const [userRole, setUserRole] = useState<UserRole>(() => {
    return (localStorage.getItem("userRole") as UserRole) || "employee";
  });
  const [currentUser, setCurrentUser] = useState<any>(() => {
    const saved = localStorage.getItem("user");
    return saved ? JSON.parse(saved) : null;
  });
  const [activeItem, setActiveItem] = useState(() => {
    const token = localStorage.getItem("token");
    if (!token) return "login";
    const role = localStorage.getItem("userRole") as UserRole;
    if (role === "manager") return "mon-equipe";
    if (role === "rh") return "espace-rh";
    if (role === "directeur") return "espace-direction";
    return "tableau-de-bord";
  });
  const [previousItem, setPreviousItem] = useState("mon-equipe");

  const handleNavigate = (item: string) => {
    setPreviousItem(activeItem);
    setActiveItem(item);
  };

  const handleLoginSuccess = (token: string, roleName: string, user: any) => {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(user));
    setCurrentUser(user);
    
    // Map backend roles to frontend roles
    let mappedRole: UserRole = "employee";
    let defaultRoute = "tableau-de-bord";

    if (roleName === "Admin" || roleName === "Directeur") { // Adjust based on exact backend naming
      mappedRole = "directeur";
      defaultRoute = "espace-direction";
    } else if (roleName === "RH") {
      mappedRole = "rh";
      defaultRoute = "espace-rh";
    } else if (roleName === "Manager") {
      mappedRole = "manager";
      defaultRoute = "mon-equipe"; 
    }

    localStorage.setItem("userRole", mappedRole);
    setUserRole(mappedRole);
    handleNavigate(defaultRoute);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userRole");
    localStorage.removeItem("user");
    setCurrentUser(null);
    handleNavigate("login");
  };

  const renderPage = () => {
    // Basic route protection based on roles could be implemented here as well

    switch (activeItem) {
      case "tableau-de-bord":
        return <EmployeeDashboard />;
      case "mes-conges":
        return <CongesPage onNavigate={handleNavigate} />;
      case "mes-absences":
        return <MesAbsencesPage />;
      case "mon-equipe":
        return <ManagerDashboard />;
      case "espace-rh":
        return <HRDashboardPage onNavigate={handleNavigate} />;
      case "espace-direction":
        return <ExecutiveDashboardPage />;
      case "gestion-conges":
        return <CongesHrPage readOnly={userRole === "directeur"} />;
      case "gestion-absences":
        return <AbsencesHrPage onNavigate={handleNavigate} readOnly={userRole === "directeur"} />;
      case "gestion-documents":
        return <DocumentsHrPage readOnly={userRole === "directeur"} />;
      case "mes-attestations":
        return <AttestationsPage />;
      case "personnel":
        return <PersonnelPage readOnly={userRole === "directeur"} />;
      default:
        return (
          <div className="flex flex-col items-center justify-center flex-1 min-h-[60vh] gap-4 p-8">
            <div className="w-16 h-16 rounded-2xl bg-[#edf4ff] flex items-center justify-center">
              <svg className="w-8 h-8 text-[#00236f]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <p className="text-[#444651] text-base font-medium" style={{ fontFamily: "'Inter', Helvetica" }}>
              Cette section est en cours de développement
            </p>
          </div>
        );
    }
  };

  if (activeItem === "login") {
    return <LoginPage onNavigate={handleNavigate} onLoginSuccess={handleLoginSuccess} />;
  }

  if (activeItem === "terms") {
    return <TermsAndConditionsPage onBack={() => setActiveItem(previousItem)} />;
  }

  return (
    <div className="flex flex-row w-full min-h-screen bg-[#f7f9fb] relative">
      <Sidebar activeItem={activeItem} onNavigate={handleNavigate} role={userRole} onLogout={handleLogout} user={currentUser} />
      <div className="flex flex-col flex-1 min-w-0">
        <Header breadcrumb={breadcrumbMap[activeItem] ?? activeItem} role={userRole} user={currentUser} />
        <main className="flex-1 overflow-y-auto">
          {renderPage()}
        </main>
      </div>


    </div>
  );
}


export default App;
