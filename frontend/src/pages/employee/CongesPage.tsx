import { useState, useEffect } from "react";
import api from "../../lib/axios";
import { ChevronLeft as ChevronLeftIcon, ChevronRight as ChevronRightIcon, Plus as PlusIcon, Info as InfoIcon, Trash2 } from "lucide-react";
import { Button } from "../../components/ui/button";
import { Card, CardContent } from "../../components/ui/card";
import { LeaveRequestForm } from "../../components/forms/LeaveRequestForm";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../components/ui/table";

interface LeaveRow {
  id: number;
  dotColor: string;
  type: string;
  dateDebut: string;
  dateFin: string;
  duree: string;
  statut: string;
  statutBg: string;
  statutText: string;
  hasInfo: boolean;
}

const formatFrenchDate = (dateString: string) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
};

const calculateDuration = (start: string, end: string) => {
  const d1 = new Date(start);
  const d2 = new Date(end);
  const diffTime = Math.abs(d2.getTime() - d1.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1; 
  return `${diffDays} Jour${diffDays > 1 ? 's' : ''}`;
};

const getStatusStyles = (statutId: number) => {
  switch (statutId) {
    case 1: return { statut: "EN ATTENTE", bg: "bg-[#6e2c001a]", text: "text-[#f39461]" }; // En attente
    case 2: return { statut: "VALIDÉE", bg: "bg-[#6cf8bb]", text: "text-[#00714d]" }; // Validé
    case 3: return { statut: "REFUSÉE", bg: "bg-[#ffdad6]", text: "text-[#93000a]" }; // Refusé
    case 4: return { statut: "ANNULÉE", bg: "bg-[#e0e3e5]", text: "text-[#444651]" }; // Annulé
    default: return { statut: "INCONNU", bg: "bg-slate-100", text: "text-slate-600" };
  }
};

const getTypeColor = (typeId: number) => {
  switch (typeId) {
    case 1: return "bg-blue-500"; // Congé Annuel
    case 2: return "bg-[#ba1a1a]"; // Maladie
    case 3: return "bg-slate-400"; // Sans Solde
    default: return "bg-orange-400"; // RTT or others
  }
};



const ROWS_PER_PAGE = 5;

export function CongesPage({ onNavigate }: { onNavigate?: (item: string) => void }) {
  const [leaveRows, setLeaveRows] = useState<LeaveRow[]>([]);
  const [statCards, setStatCards] = useState<any[]>([]);
  const [leaveTypes, setLeaveTypes] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedYear, setSelectedYear] = useState("all");
  const [selectedStatut, setSelectedStatut] = useState("all");
  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);

  const fetchConges = async () => {
    try {
      const response = await api.get('/employee/conges');
      const { my_conges, leave_types, balances } = response.data;

      const mappedRows = my_conges.map((conge: any) => {
        const styles = getStatusStyles(conge.statut_conge_id);
        return {
          id: conge.id,
          dotColor: getTypeColor(conge.type_conge_id),
          type: conge.type_conge?.name || "Autre",
          dateDebut: formatFrenchDate(conge.date_debut),
          dateFin: formatFrenchDate(conge.date_fin),
          duree: calculateDuration(conge.date_debut, conge.date_fin),
          statut: styles.statut,
          statutBg: styles.bg,
          statutText: styles.text,
          hasInfo: conge.statut_conge_id === 3 // Refusée
        };
      });

      setLeaveRows(mappedRows);
      setLeaveTypes(leave_types);
      setStatCards([
        { label: "SOLDE CONGÉS PAYÉS", value: balances.payes.toString(), unit: "Jours", valueColor: "text-[#00236f]" },
        { label: "SOLDE RTT", value: balances.rtt.toString(), unit: "Jours", valueColor: "text-[#00236f]" },
        { label: "EN ATTENTE", value: balances.en_attente.toString(), unit: "Demandes", valueColor: "text-[#f39461]" },
      ]);
    } catch (error) {
      console.error("Failed to fetch leaves", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchConges();
  }, []);

  const handleDelete = async (id: number) => {
    if (!window.confirm("Êtes-vous sûr de vouloir annuler cette demande ?")) return;
    try {
      await api.delete(`/employee/conges/${id}`);
      fetchConges();
    } catch (error) {
      alert("Erreur lors de l'annulation de la demande.");
    }
  };

  const uniqueYears = Array.from(
    new Set(
      leaveRows
        .map((row) => {
          const match = row.dateDebut.match(/\d{4}$/);
          return match ? match[0] : null;
        })
        .filter((y): y is string => !!y)
    )
  ).sort((a, b) => b.localeCompare(a));

  const filtered = leaveRows.filter((row) => {
    const yearMatch = selectedYear === "all" || row.dateDebut.includes(selectedYear);
    const statutMatch =
      selectedStatut === "all" ||
      (selectedStatut === "validee" && row.statut === "VALIDÉE") ||
      (selectedStatut === "en_attente" && row.statut === "EN ATTENTE") ||
      (selectedStatut === "refusee" && row.statut === "REFUSÉE") ||
      (selectedStatut === "annulee" && row.statut === "ANNULÉE");
    return yearMatch && statutMatch;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / ROWS_PER_PAGE));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const paginatedRows = filtered.slice(
    (safeCurrentPage - 1) * ROWS_PER_PAGE,
    safeCurrentPage * ROWS_PER_PAGE
  );

  const handleStatutChange = (val: string) => {
    setSelectedStatut(val);
    setCurrentPage(1);
  };

  const handleYearChange = (val: string) => {
    setSelectedYear(val);
    setCurrentPage(1);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-[#00236f]/20 border-t-[#00236f] rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-[1600px] mx-auto font-sans flex flex-col gap-6">
      <div className="items-end justify-between flex self-stretch w-full">
        <div className="inline-flex flex-col items-start gap-2">
          <h1 className="font-normal text-[#00236f] text-4xl tracking-[-0.90px] leading-10 whitespace-nowrap" style={{ fontFamily: "'Arya', Helvetica" }}>
            Historique des Congés
          </h1>
          <p className="font-normal text-[#444651] text-base tracking-[0] leading-6" style={{ fontFamily: "'Inter', Helvetica" }}>
            Gérez vos absences et consultez le statut de vos demandes en temps réel.
          </p>
        </div>
        <Button 
          onClick={() => setIsLeaveModalOpen(true)}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-lg shadow-[0px_12px_40px_#191c1e14,0px_4px_20px_#191c1e0a] bg-[linear-gradient(177deg,rgba(30,58,138,1)_0%,rgba(0,35,111,1)_100%)] text-white font-normal text-base h-auto border-0 hover:opacity-90"
        >
          <PlusIcon className="w-4 h-4" />
          Nouvelle Demande
        </Button>
      </div>

      <div className="grid grid-cols-4 gap-6 w-full">
        <div className="col-span-3 grid grid-cols-3 gap-6">
          {statCards.map((card) => (
            <Card
              key={card.label}
              className="w-full bg-white rounded-xl border border-solid border-[#ffffff33] shadow-[0px_12px_40px_#191c1e14,0px_4px_20px_#191c1e0a]"
            >
              <CardContent className="flex flex-col items-start gap-1 pt-6 pb-10 px-6">
                <span className="font-bold text-[#444651] text-xs tracking-[0.60px] leading-4" style={{ fontFamily: "'Inter', Helvetica" }}>
                  {card.label}
                </span>
                <div className="flex items-baseline gap-1 mt-1">
                  <span
                    className={`font-normal ${card.valueColor} text-3xl tracking-[0] leading-9 whitespace-nowrap`}
                    style={{ fontFamily: "'Arya', Helvetica" }}
                  >
                    {card.value}
                  </span>
                  <span className="font-normal text-[#444651] text-sm tracking-[0] leading-5 whitespace-nowrap" style={{ fontFamily: "'Manrope', Helvetica" }}>
                    {card.unit}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="col-span-1 flex flex-col items-start justify-center gap-4 p-6 bg-[#f2f4f6] rounded-xl">
          <div className="flex flex-col items-start w-full gap-1">
            <span className="font-bold text-[#444651] text-[10px] tracking-[0] leading-[15px] whitespace-nowrap" style={{ fontFamily: "'Inter', Helvetica" }}>
              ANNÉE
            </span>
            <Select value={selectedYear} onValueChange={handleYearChange}>
              <SelectTrigger className="w-full h-[38px] bg-white rounded-lg border-0 font-normal text-[#00236f] text-sm">
                <SelectValue placeholder="Sélectionner..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes les années</SelectItem>
                {uniqueYears.map((y) => (
                  <SelectItem key={y} value={y}>{y}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col items-start w-full gap-1">
            <span className="font-bold text-[#444651] text-[10px] tracking-[0] leading-[15px] whitespace-nowrap" style={{ fontFamily: "'Inter', Helvetica" }}>
              STATUT
            </span>
            <Select value={selectedStatut} onValueChange={handleStatutChange}>
              <SelectTrigger className="w-full h-[38px] bg-white rounded-lg border-0 font-normal text-[#00236f] text-sm">
                <SelectValue placeholder="Tous les statuts" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les statuts</SelectItem>
                <SelectItem value="validee">Validée</SelectItem>
                <SelectItem value="en_attente">En attente</SelectItem>
                <SelectItem value="refusee">Refusée</SelectItem>
                <SelectItem value="annulee">Annulée</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <Card className="w-full bg-white rounded-xl overflow-hidden border border-solid border-[#ffffff33] shadow-[0px_12px_40px_#191c1e14,0px_4px_20px_#191c1e0a]">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-[#f8fafc80] hover:bg-[#f8fafc80]">
                <TableHead className="px-8 py-5 font-bold text-[#444651] text-[11px] tracking-[1.10px] leading-normal w-[220px]" style={{ fontFamily: "'Inter', Helvetica" }}>
                  TYPE DE CONGÉ
                </TableHead>
                <TableHead className="px-8 py-5 font-bold text-[#444651] text-[11px] tracking-[1.10px] leading-normal" style={{ fontFamily: "'Inter', Helvetica" }}>
                  DATE DE DÉBUT
                </TableHead>
                <TableHead className="px-8 py-5 font-bold text-[#444651] text-[11px] tracking-[1.10px] leading-normal" style={{ fontFamily: "'Inter', Helvetica" }}>
                  DATE DE FIN
                </TableHead>
                <TableHead className="px-8 py-5 font-bold text-[#444651] text-[11px] tracking-[1.10px] leading-normal" style={{ fontFamily: "'Inter', Helvetica" }}>
                  DURÉE
                </TableHead>
                <TableHead className="px-8 py-5 font-bold text-[#444651] text-[11px] tracking-[1.10px] leading-normal" style={{ fontFamily: "'Inter', Helvetica" }}>
                  STATUT
                </TableHead>
                <TableHead className="px-8 py-5 font-bold text-[#444651] text-[11px] tracking-[1.10px] leading-normal text-right" style={{ fontFamily: "'Inter', Helvetica" }}>
                  ACTIONS
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedRows.map((row) => (
                <TableRow key={row.id} className="border-t border-slate-50 hover:bg-slate-50/50">
                  <TableCell className="px-8 py-5">
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full flex-shrink-0 ${row.dotColor}`} />
                      <span className="font-normal text-[#00236f] text-base leading-normal" style={{ fontFamily: "'Inter', Helvetica" }}>
                        {row.type}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="px-8 py-5">
                    <span className="font-medium text-[#444651] text-base leading-normal" style={{ fontFamily: "'Inter', Helvetica" }}>
                      {row.dateDebut}
                    </span>
                  </TableCell>
                  <TableCell className="px-8 py-5">
                    <span className="font-medium text-[#444651] text-base leading-normal" style={{ fontFamily: "'Inter', Helvetica" }}>
                      {row.dateFin}
                    </span>
                  </TableCell>
                  <TableCell className="px-8 py-5">
                    <span className="font-bold text-[#00236f] text-base leading-normal" style={{ fontFamily: "'Inter', Helvetica" }}>
                      {row.duree}
                    </span>
                  </TableCell>
                  <TableCell className="px-8 py-5">
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full ${row.statutBg} ${row.statutText} font-bold text-[10px] tracking-[0.50px] leading-normal whitespace-nowrap`}
                        style={{ fontFamily: "'Inter', Helvetica" }}
                      >
                        {row.statut}
                      </span>
                      {row.hasInfo && (
                        <InfoIcon className="w-[15px] h-[15px] text-[#93000a]" />
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="px-8 py-5 text-right">
                    <div className="inline-flex items-center gap-2 justify-end">
                      {row.statut === "EN ATTENTE" && (
                        <button 
                          onClick={() => handleDelete(row.id)}
                          title="Annuler"
                          className="p-1.5 rounded-md hover:bg-red-50 text-red-600 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {paginatedRows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="px-8 py-12 text-center text-slate-400 text-sm">
                    Aucune demande trouvée
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
          <div className="flex items-center justify-between px-8 py-4 bg-[#f8fafc4c] border-t border-slate-50">
            <span className="font-medium text-[#444651] text-xs tracking-[0] leading-4 whitespace-nowrap" style={{ fontFamily: "'Inter', Helvetica" }}>
              Affichage de {paginatedRows.length} sur {filtered.length} demandes
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                className="h-9 w-9 p-0 rounded-lg border border-solid border-[#c5c5d34c] flex items-center justify-center"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={safeCurrentPage === 1}
              >
                <ChevronLeftIcon className="w-4 h-4 text-[#00236f]" />
              </Button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <Button
                  key={page}
                  size="sm"
                  className={`h-9 w-9 p-0 rounded-lg flex items-center justify-center font-bold text-xs ${
                    safeCurrentPage === page
                      ? "bg-[#00236f] text-white shadow-[0px_1px_2px_#0000000d] border-0"
                      : "bg-transparent text-[#00236f] border border-solid border-[#c5c5d34c] hover:bg-slate-50"
                  }`}
                  onClick={() => setCurrentPage(page)}
                >
                  {page}
                </Button>
              ))}
              <Button
                variant="outline"
                size="sm"
                className="h-9 w-9 p-0 rounded-lg border border-solid border-[#c5c5d34c] flex items-center justify-center"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={safeCurrentPage === totalPages}
              >
                <ChevronRightIcon className="w-4 h-4 text-[#00236f]" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-8 w-full">
        <Card className="relative w-full bg-[#00236f] rounded-xl overflow-hidden shadow-[0px_12px_40px_#191c1e14,0px_4px_20px_#191c1e0a] border-0">
          <CardContent className="flex flex-col items-start justify-center p-8 min-h-40">
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-[#ffffff1a] rounded-full blur-[32px]" />
            <div className="pb-2 w-full">
              <h2 className="font-bold text-white text-xl tracking-[0] leading-7" style={{ fontFamily: "'Manrope', Helvetica" }}>
                Besoin d&apos;aide ?
              </h2>
            </div>
            <div className="pb-4 max-w-sm w-full">
              <p className="font-normal text-[#ffffffcc] text-sm tracking-[0] leading-5" style={{ fontFamily: "'Inter', Helvetica" }}>
                Consultez la politique de congés de l&apos;entreprise ou contactez le service RH pour toute question relative à vos droits.
              </p>
            </div>
            <div className="flex items-center gap-2 w-full">
              <button 
                onClick={() => onNavigate?.("terms")}
                className="font-bold text-[#6ffbbe] text-sm tracking-[0] leading-5 whitespace-nowrap hover:underline" 
                style={{ fontFamily: "'Inter', Helvetica" }}
              >
                Voir la politique RH
              </button>
              <ChevronRightIcon className="w-4 h-4 text-[#6ffbbe]" />
            </div>
          </CardContent>
        </Card>

        <Card className="w-full bg-[#f2f4f6] rounded-xl border border-dashed border-[#c5c5d366] shadow-none">
          <CardContent className="flex flex-col items-start justify-center px-8 py-10">
            <div className="pb-3 w-full">
              <h2 className="font-bold text-[#00236f] text-lg tracking-[0] leading-7 whitespace-nowrap" style={{ fontFamily: "'Manrope', Helvetica" }}>
                Délai de traitement
              </h2>
            </div>
            <p className="font-normal text-[#444651] text-sm tracking-[0] leading-5" style={{ fontFamily: "'Inter', Helvetica" }}>
              Les demandes de congés sont généralement traitées sous 48h ouvrées par votre manager direct. Vous recevrez une notification par email dès validation.
            </p>
          </CardContent>
        </Card>
      </div>

      {isLeaveModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="animate-in fade-in zoom-in-95 duration-200">
            <LeaveRequestForm 
              leaveTypes={leaveTypes}
              onCancel={() => setIsLeaveModalOpen(false)}
              onSubmit={async (formData) => {
                try {
                  const typeObj = leaveTypes.find((t: any) => t.name === formData.type);
                  const typeId = typeObj ? typeObj.id : 1;

                  await api.post('/employee/conges', {
                    date_debut: formData.startDate,
                    date_fin: formData.endDate,
                    type_conge_id: typeId,
                    motif: formData.comment || 'Demande via espace employé'
                  });

                  setIsLeaveModalOpen(false);
                  fetchConges();
                } catch (err) {
                  alert("Erreur lors de la soumission.");
                }
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
