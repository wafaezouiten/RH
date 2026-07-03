<?php

namespace App\Http\Controllers;

use App\Models\Conge;
use App\Models\User;
use App\Models\Departement;
use App\Models\TypeDocument;
use App\Models\Document;
use App\Models\Role;
use App\Models\DemandeAttestation;
use App\Models\Historique;
use App\Models\StatutConge;
use App\Models\TypeConge;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Storage;
use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Support\Facades\Auth;

class RHController extends Controller
{
    /*
    |----------------------------------------
    | DASHBOARD
    |----------------------------------------
    */
    public function index()
    {
        return response()->json([
            'employees' => User::with(['departement', 'role'])->paginate(10),
            'conges' => Conge::with(['user', 'typeConge', 'statutConge'])->latest()->paginate(10),
            'departements' => Departement::withCount('users')->get(),
            'roles' => Role::all(),
            'documents' => Document::with(['user', 'typeDocument'])->paginate(10),
            'attestations' => DemandeAttestation::whereRaw('LOWER(statut) = ?', ['en_attente'])->with('user.role')->get(),

            'stats' => [
                'total_employees' => User::count(),
                'pending_attestations' => DemandeAttestation::whereRaw('LOWER(statut) = ?', ['en_attente'])->count(),
                'on_leave_today' => Conge::whereDate('date_debut', '<=', now())
                    ->whereDate('date_fin', '>=', now())
                    ->count(),
            ]
        ]);
    }

    /*
    |----------------------------------------
    | EMPLOYEES
    |----------------------------------------
    */

    public function getEmployees(Request $request)
    {
        if ($request->query('all')) {
            return response()->json(User::with(['departement', 'role'])->get());
        }
        return response()->json(
            User::with(['departement', 'role'])
                ->paginate(10)
        );
    }

    public function getEmployee($id)
    {
        return response()->json(
            User::with(['departement', 'role'])->findOrFail($id)
        );
    }

    public function storeEmployee(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required',
            'prenom' => 'required',
            'email' => 'required|email|unique:utilisateurs,email',
            'password' => 'required',
            'role_id' => 'required|exists:roles,id',
            'departement_id' => 'required|exists:departements,id',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }
        $data = $validator->validated();
        $data['password'] = Hash::make($data['password']);

        $user = User::create($data);

        Historique::log('Création employé', 'User', $user->id);

        return response()->json([
            'message' => 'Employee created',
            'user' => $user
        ], 201);
    }

    public function updateEmployee(Request $request, $id)
    {
        $employee = User::findOrFail($id);

        if ($employee->role_id == 1) {
            return response()->json([
                'message' => 'Cannot modify admin user'
            ], 403);
        }

        $validated = $request->validate([
            'name' => 'required',
            'prenom' => 'required',
            'email' => 'required|email|unique:utilisateurs,email,' . $employee->id,
            'role_id' => 'required|exists:roles,id',
            'departement_id' => 'required|exists:departements,id',
        ]);

        if ($validated['role_id'] == 1) {
            return response()->json([
                'message' => 'Cannot assign admin role'
            ], 403);
        }
        $employee->update($validated);

        Historique::log('Modification employé', 'User', $employee->id);

        return response()->json([
            'message' => 'Employee updated',
            'employee' => $employee
        ]);
    }

    public function deleteEmployee($id)
    {
        $user = User::find($id);

        if (!$user) {
            return response()->json(['message' => 'Employee not found'], 404);
        }

        if ($user->role && $user->role->name === 'Admin') {
            return response()->json([
                'message' => 'Cannot delete admin'
            ], 403);
        }
        $user->delete();

        Historique::log('Suppression employé', 'User', $user->id);

        return response()->json([
            'message' => 'Employee deleted'
        ]);
    }

    /*
    |----------------------------------------
    | Type Conge
    |----------------------------------------
    */
    public function getTypesConge()
    {
        return response()->json(TypeConge::all());
    }

    public function getTypeCongeById($id)
    {
        $type = TypeConge::findOrFail($id);

        return response()->json($type);
    }

    public function storeTypeConge(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
        ]);

        // Prevent duplicate type names
        $exists = TypeConge::where('name', $request->name)->exists();

        if ($exists) {
            return response()->json([
                'message' => 'This leave type already exists'
            ], 422);
        }

        $type = TypeConge::create([
            'name' => ucfirst(strtolower($request->name))
        ]);

        Historique::log('Création type congé', 'TypeConge', $type->id);


        return response()->json([
            'message' => 'Type de congé created successfully',
            'type' => $type
        ]);
    }

    public function updateTypeConge(Request $request, $id)
    {
        $request->validate([
            'name' => 'required|string|max:255',
        ]);

        $type = TypeConge::findOrFail($id);

        // Prevent duplicate name except current one
        $exists = TypeConge::where('name', $request->name)
            ->where('id', '!=', $id)
            ->exists();

        if ($exists) {
            return response()->json([
                'message' => 'This leave type already exists'
            ], 422);
        }

        $type->update([
            'name' => ucfirst(strtolower($request->name))
        ]);

        Historique::log('Modification type congé', 'TypeConge', $type->id);


        return response()->json([
            'message' => 'Type de congé updated successfully',
            'type' => $type
        ]);
    }

    public function deleteTypeConge($id)
    {
        $type = TypeConge::findOrFail($id);

        // Prevent deletion if used in leaves
        $used = Conge::where('type_conge_id', $id)->exists();

        if ($used) {
            return response()->json([
                'message' => 'Cannot delete this type because it is used in leave requests'
            ], 403);
        }

        $type->delete();

        Historique::log('Suppression type congé', 'TypeConge', $type->id);


        return response()->json([
            'message' => 'Type de congé deleted successfully'
        ]);
    }
    /*
    |----------------------------------------
    | CONGES
    |----------------------------------------
    */

    public function getConges()
    {
        return response()->json(
            Conge::with(['user', 'typeConge', 'statutConge'])->get()
        );
    }

    public function storeConge(Request $request)
    {
        $request->validate([
            'utilisateur_id' => 'required|exists:utilisateurs,id',
            'date_debut' => 'required|date',
            'date_fin' => 'required|date|after_or_equal:date_debut',
            'motif' => 'nullable|string',
            'type_conge_id' => 'required|exists:type_conges,id',
            'statut_conge_id' => 'nullable|exists:statut_conges,id',
        ]);

        $pending = $request->statut_conge_id ?? StatutConge::where('libelle', 'En attente')->value('id');

        if (!$pending) {
            return response()->json([
                'message' => 'Statut introuvable'
            ], 500);
        }

        $conge = Conge::create([
            'date_debut' => $request->date_debut,
            'date_fin' => $request->date_fin,
            'motif' => $request->motif,
            'utilisateur_id' => $request->utilisateur_id,
            'type_conge_id' => $request->type_conge_id,
            'statut_conge_id' => $pending,
        ]);

        Historique::log('Création congé RH', 'Conge', $conge->id);


        return response()->json([
            'message' => 'Conge created successfully',
            'data' => $conge
        ], 201);
    }

    public function updateConge(Request $request, $id)
    {
        $request->validate([
            'utilisateur_id' => 'required|exists:utilisateurs,id',
            'date_debut' => 'required|date',
            'date_fin' => 'required|date|after_or_equal:date_debut',
            'motif' => 'nullable|string',
            'type_conge_id' => 'required|exists:type_conges,id',
            'statut_conge_id' => 'nullable|exists:statut_conges,id',
        ]);

        $conge = Conge::findOrFail($id);
        $pending = $request->statut_conge_id ?? StatutConge::where('libelle', 'En attente')->value('id');

        $conge->update([
            'date_debut' => $request->date_debut,
            'date_fin' => $request->date_fin,
            'motif' => $request->motif,
            'utilisateur_id' => $request->utilisateur_id,
            'type_conge_id' => $request->type_conge_id,
            'statut_conge_id' => $pending,
        ]);

        Historique::log('Modification congé', 'Conge', $conge->id);

        return response()->json([
            'message' => 'Conge updated successfully',
            'data' => $conge
        ]);
    }

    public function updateCongeStatus(Request $request, $id)
    {
        $request->validate([
            'statut_conge_id' => 'required|exists:statut_conges,id',
        ]);

        $conge = Conge::findOrFail($id);

        $conge->update([
            'statut_conge_id' => $request->statut_conge_id,
            'approver' => Auth::id(),
            'approved_at' => now(),
        ]);
        Historique::log('Changement statut congé', 'Conge', $conge->id);

        return response()->json([
            'message' => 'Status updated successfully',
            'data' => $conge
        ]);
    }

    public function cancelConge($id)
    {
        $conge = Conge::findOrFail($id);

        $conge->update([
            'statut_conge_id' => 3
        ]);

        Historique::log('Annulation congé', 'Conge', $conge->id);


        return response()->json([
            'message' => 'Leave cancelled',
            'conge' => $conge
        ]);
    }

    public function deleteConge($id)
    {
        $conge = Conge::findOrFail($id);
        $conge->delete();

        Historique::log('Suppression congé', 'Conge', $conge->id);

        return response()->json([
            'message' => 'Leave deleted successfully'
        ]);
    }

    /*
    |----------------------------------------
    | DOCUMENTS
    |----------------------------------------
    */

    public function getDocuments()
    {
        return response()->json(
            Document::with(['user', 'typeDocument'])
                ->paginate(10)
        );
    }

    public function getDocumentsByUser($id)
    {
        return response()->json(
            Document::where('utilisateur_id', $id)
                ->paginate(10)
        );
    }

    public function uploadDocument(Request $request)
    {
        $request->validate([
            'name' => 'required',
            'file' => 'required|mimes:pdf,jpg,jpeg,png|max:10240',
            'utilisateur_id' => 'required|exists:utilisateurs,id',
        ]);

        $path = $request->file('file')->store('documents', 'public');

        $doc = Document::create([
            'name' => $request->name,
            'file_path' => $path,
            'utilisateur_id' => $request->utilisateur_id,
            'type_document_id' => $request->type_document_id ?? null,
        ]);

        Historique::log('Upload document', 'Document', $doc->id);


        return response()->json([
            'message' => 'Document uploaded',
            'document' => $doc
        ]);
    }

    public function deleteDocument($id)
    {
        $doc = Document::findOrFail($id);

        // delete file from storage
        if ($doc->file_path) {
            Storage::disk('public')->delete($doc->file_path);
        }

        $doc->delete();

        Historique::log('Suppression document', 'Document', $doc->id);


        return response()->json([
            'message' => 'Document deleted'
        ]);
    }

    public function downloadDocument($id)
    {
        $doc = Document::findOrFail($id);

        if (!Storage::disk('public')->exists($doc->file_path)) {
            return response()->json([
                'message' => 'File not found'
            ], 404);
        }

        Historique::log('Téléchargement document', 'Document', $doc->id);
        return Storage::disk('public')->download($doc->file_path);
    }

    /*
    |----------------------------------------
    | DEPARTEMENTS
    |----------------------------------------
    */

    public function getDepartements(Request $request)
    {
        if ($request->query('all')) {
            return response()->json(Departement::all());
        }
        return response()->json(
            Departement::paginate(10)
        );
    }

    public function getRoles()
    {
        return response()->json(Role::all());
    }

    public function storeDept(Request $request)
    {
        $request->validate([
            'nom' => 'required'
        ]);

        $dept = Departement::create($request->only('nom'));

        Historique::log('Création département', 'Departement', $dept->id);


        return response()->json([
            'message' => 'Department created',
            'departement' => $dept
        ]);
    }

    public function getDepartement($id)
    {
        return response()->json(Departement::findOrFail($id));
    }
    public function updateDepartement(Request $request, $id)
    {
        $request->validate([
            'nom' => 'required'
        ]);

        $dep = Departement::findOrFail($id);
        $dep->update([
            'nom' => $request->nom
        ]);

        Historique::log('Modification département', 'Departement', $dep->id);


        return response()->json([
            'message' => 'Department updated',
            'departement' => $dep
        ]);
    }

    public function deleteDepartement($id)
    {
        $dep = Departement::findOrFail($id);
        $dep->delete();

        Historique::log('Suppression département', 'Departement', $dep->id);


        return response()->json([
            'message' => 'Department deleted'
        ]);
    }

    /*
    |----------------------------------------
    | TYPE DOCUMENTS
    |----------------------------------------
    */

    public function getTypes()
    {
        return response()->json(TypeDocument::all());
    }

    public function getType($id)
    {
        return response()->json(TypeDocument::findOrFail($id));
    }

    public function storeType(Request $request)
    {
        $request->validate([
            'name' => 'required'
        ]);

        $type = TypeDocument::create($request->only('name'));
        Historique::log('Création type document', 'TypeDocument', $type->id);

        return response()->json([
            'message' => 'Type document created',
            'type_document' => $type
        ]);
    }

    public function updateType(Request $request, $id)
    {
        $request->validate([
            'name' => 'required'
        ]);

        $type = TypeDocument::findOrFail($id);

        $type->update([
            'name' => $request->name
        ]);
        Historique::log('Modification type document', 'TypeDocument', $type->id);

        return response()->json([
            'message' => 'Type document updated',
            'type_document' => $type
        ]);
    }

    public function deleteType($id)
    {
        $type = TypeDocument::findOrFail($id);

        if ($type->documents()->count() > 0) {
            return response()->json([
                'message' => 'Cannot delete: type is used by documents'
            ], 400);
        }

        $type->delete();

        Historique::log('Suppression type document', 'TypeDocument', $type->id);

        return response()->json([
            'message' => 'Type deleted successfully'
        ]);
    }

    //-----ATTESTATIONS 

    public function getAttestations()
    {
        $attestations = DemandeAttestation::with('user')
            ->orderBy('created_at', 'desc')
            ->paginate(10);

        return response()->json([
            'message' => 'All attestation requests',
            'data' => $attestations
        ]);
    }

    public function getAttestation($id)
    {
        $attestation = DemandeAttestation::with('user')->findOrFail($id);

        return response()->json([
            'data' => $attestation
        ]);
    }

    //  Approve / Deliver attestation
    public function deliverAttestation(Request $request, $id)
    {
        $attestation = DemandeAttestation::findOrFail($id);

        if (strtolower($attestation->statut) !== 'en_attente') {
            return response()->json([
                'message' => 'Already processed'
            ], 400);
        }

        $attestation->update([
            'statut' => 'livré',
            'document_id' => $request->document_id
        ]);

        Historique::log('Livraison attestation', 'Attestation', $attestation->id);

        return response()->json([
            'message' => 'Attestation approved and delivered',
            'data' => $attestation
        ]);
    }

    //  Reject attestation
    public function rejectAttestation($id)
    {
        $attestation = DemandeAttestation::findOrFail($id);

        if (strtolower($attestation->statut) !== 'en_attente') {
            return response()->json([
                'message' => 'Already processed'
            ], 400);
        }

        $attestation->update([
            'statut' => 'refusé'
        ]);

        Historique::log('Attestation refusée', 'Attestation', $attestation->id);


        return response()->json([
            'message' => 'Attestation rejected',
            'data' => $attestation
        ]);
    }

    public function storeAttestation(Request $request)
    {
        $request->validate([
            'utilisateur_id' => 'required|exists:utilisateurs,id',
            'type' => 'required|string',
        ]);

        $attestation = DemandeAttestation::create([
            'utilisateur_id' => $request->utilisateur_id,
            'type' => $request->type,
            'statut' => 'en_attente',
        ]);

        Historique::log('Création attestation', 'Attestation', $attestation->id);

        return response()->json([
            'message' => 'Attestation created by HR',
            'data' => $attestation
        ]);
    }

    // delete 
    public function deleteAttestation($id)
    {
        $attestation = DemandeAttestation::findOrFail($id);
        $attestation->delete();

        Historique::log('Suppression attestation', 'Attestation', $attestation->id);


        return response()->json([
            'message' => 'Attestation deleted'
        ]);
    }
}
