<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Role;
use App\Models\Departement;
use App\Models\Historique;
use App\Models\TypeConge;
use App\Models\Conge;
use App\Models\Absence;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class AdminController extends Controller
{
    /*
    |----------------------------------------
    | DASHBOARD
    |----------------------------------------
    */
    public function index()
    {
        $now = Carbon::now();
        $startOfMonth = $now->copy()->startOfMonth();

        // Absences (last 6 months evolution)
        $absenceEvolution = [];
        for ($i = 5; $i >= 0; $i--) {
            $monthStart = $now->copy()->subMonths($i)->startOfMonth();
            $monthEnd = $now->copy()->subMonths($i)->endOfMonth();
            
            $absenceEvolution[] = [
                'name' => strtoupper($monthStart->translatedFormat('M')),
                'absences' => Absence::whereBetween('date_debut', [$monthStart, $monthEnd])->count()
            ];
        }

        // Leave Type Distribution
        $leaveDistribution = DB::table('conges')
            ->join('type_conges', 'conges.type_conge_id', '=', 'type_conges.id')
            ->select('type_conges.name', DB::raw('count(*) as value'))
            ->groupBy('type_conges.name')
            ->get();

        return response()->json([
            'users' => User::with(['role', 'departement'])->latest()->paginate(10),
            'roles' => Role::all(),
            'departements' => Departement::withCount('users')->paginate(10),
            'type_conges' => TypeConge::paginate(10),
            
            // Executive Dashboard Data
            'dashboard' => [
                'kpis' => [
                    'total_employees' => User::count(),
                    'absenteeism_rate' => Absence::whereMonth('date_debut', $now->month)->count() > 0 ? round((Absence::whereMonth('date_debut', $now->month)->count() / max(User::count(), 1)) * 100, 1) : 0,
                    'active_leaves' => Conge::whereDate('date_debut', '<=', $now)->whereDate('date_fin', '>=', $now)->where('statut_conge_id', 2)->count(),
                    'new_hires' => User::whereMonth('created_at', $now->month)->count()
                ],
                'charts' => [
                    'leave_distribution' => $leaveDistribution,
                    'absence_evolution' => $absenceEvolution
                ],
                'recent_hires' => User::with(['role', 'departement'])->latest()->take(5)->get()
            ],

            'stats' => [
                'total_users' => User::count(),
                'total_departements' => Departement::count(),
                'total_roles' => Role::count(),
                'total_type_conges' => TypeConge::count(),
            ]
        ]);
    }

    /*
    |----------------------------------------
    | USERS
    |----------------------------------------
    */
    public function getUsers()
    {
        return User::with(['role', 'departement'])->latest()->paginate(10);
    }

    public function getUser($id)
    {
        $user = User::with(['role', 'departement'])->find($id);

        if (!$user) {
            return response()->json(['message' => 'User not found'], 404);
        }

        return response()->json($user);
    }

    public function storeUser(Request $request)
    {
        $existing = User::where('email', $request->email)->first();

        if ($existing) {
            return response()->json(['message' => 'User already exists'], 409);
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'prenom' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|min:8',
            'role_id' => 'required|exists:roles,id',
            'departement_id' => 'required|exists:departements,id',
        ]);

        $validated['password'] = Hash::make($validated['password']);

        $user = User::create($validated);

        Historique::log('Création utilisateur', 'User', $user->id);


        return response()->json([
            'message' => 'User created successfully',
            'user' => $user
        ], 201);
    }

    public function updateUser(Request $request, $id)
    {
        $user = User::find($id);

        if (!$user) {
            return response()->json(['message' => 'User not found'], 404);
        }

        if ($user->role_id == 1) {
            return response()->json(['message' => 'Cannot modify admin'], 403);
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'prenom' => 'required|string|max:255',
            'email' => [
                'required',
                'email',
                Rule::unique('users')->ignore($user->id)
            ],
            'role_id' => 'required|exists:roles,id',
            'departement_id' => 'required|exists:departements,id',
            'password' => 'nullable|min:8',
        ]);

        if ($validated['role_id'] == 1) {
            return response()->json(['message' => 'Cannot assign admin role'], 403);
        }

        if (!empty($validated['password'])) {
            $validated['password'] = Hash::make($validated['password']);
        } else {
            unset($validated['password']);
        }

        $user->update($validated);

        Historique::log('Modification utilisateur', 'User', $user->id);


        return response()->json([
            'message' => 'User updated successfully',
            'user' => $user
        ]);
    }

    public function deleteUser($id)
    {
        $user = User::find($id);

        if (!$user) {
            return response()->json(['message' => 'User not found'], 404);
        }

        if ($user->role_id == 1) {
            return response()->json(['message' => 'Cannot delete admin'], 403);
        }

        $user->delete();

        Historique::log('Suppression utilisateur', 'User', $user->id);


        return response()->json(['message' => 'User deleted successfully']);
    }

    /*
    |----------------------------------------
    | DEPARTEMENTS
    |----------------------------------------
    */
    public function getDepartements()
    {
        return Departement::withCount('users')->paginate(10);
    }

    public function storeDept(Request $request)
    {
        $request->validate([
            'nom' => 'required|string|unique:departements,nom'
        ]);

        $dept = Departement::create($request->only('nom'));

        Historique::log('Création département', 'Departement', $dept->id);


        return response()->json([
            'message' => 'Department created',
            'departement' => $dept
        ]);
    }

    public function updateDept(Request $request, $id)
    {
        $dept = Departement::find($id);

        if (!$dept) {
            return response()->json(['message' => 'Department not found'], 404);
        }

        $validated = $request->validate([
            'nom' => [
                'required',
                'string',
                Rule::unique('departements', 'nom')->ignore($dept->id)
            ]
        ]);

        $dept->update($validated);

        Historique::log('Modification département', 'Departement', $dept->id);


        return response()->json([
            'message' => 'Department updated',
            'departement' => $dept
        ]);
    }

    public function deleteDept($id)
    {
        $dept = Departement::withCount('users')->find($id);

        if (!$dept) {
            return response()->json(['message' => 'Department not found'], 404);
        }

        if ($dept->users_count > 0) {
            return response()->json([
                'message' => 'Cannot delete department with users',
                'users_count' => $dept->users_count
            ], 422);
        }

        $dept->delete();
        Historique::log('Suppression département', 'Departement', $dept->id);


        return response()->json(['message' => 'Department deleted']);
    }

    /*
    |----------------------------------------
    | TYPE CONGES
    |----------------------------------------
    */
    public function getTypeConges()
    {
        return TypeConge::paginate(10);
    }

    public function storeTypeConge(Request $request)
    {
        $request->validate([
            'name' => 'required|string|unique:type_conges,name'
        ]);

        $type = TypeConge::create($request->only('name'));
        Historique::log('Création type congé', 'TypeConge', $type->id);


        return response()->json([
            'message' => 'Type conge created',
            'type_conge' => $type
        ]);
    }

    public function updateTypeConge(Request $request, $id)
    {
        $type = TypeConge::find($id);

        if (!$type) {
            return response()->json(['message' => 'Type not found'], 404);
        }

        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                Rule::unique('type_conges', 'name')->ignore($type->id)
            ]
        ]);

        $type->update($validated);

        Historique::log('Modification type congé', 'TypeConge', $type->id);


        return response()->json([
            'message' => 'Type conge updated',
            'type_conge' => $type
        ]);
    }

    public function deleteTypeConge($id)
    {
        $type = TypeConge::withCount('conges')->find($id);

        if (!$type) {
            return response()->json(['message' => 'Type not found'], 404);
        }

        if ($type->conges_count > 0) {
            return response()->json([
                'message' => 'Cannot delete type used in congés',
                'conges_count' => $type->conges_count
            ], 422);
        }

        $type->delete();

        Historique::log('Suppression type congé', 'TypeConge', $type->id);


        return response()->json(['message' => 'Type deleted']);
    }
}
