<?php

namespace App\Http\Controllers;

use App\Models\Conge;
use App\Models\Historique;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class ManagerController extends Controller
{
    /*
    | DASHBOARD (Manager overview)
    */
    public function index()
    {
        $manager = Auth::user();

        return response()->json([
            /*
            | Team leave requests (same department only)
            */
            'team_requests' => Conge::whereHas('user', function ($q) use ($manager) {
                $q->where('departement_id', $manager->departement_id);
            })
            ->with(['user', 'typeConge', 'statutConge'])
            ->latest()
            ->get(),

            /*
            | Manager's own leave requests
            */
            'my_conges' => Conge::where('utilisateur_id', $manager->id)
                ->with(['typeConge', 'statutConge'])
                ->latest()
                ->get(),

            /*
            | Statistics
            */
            'stats' => [
                'team_total' => User::where('departement_id', $manager->departement_id)
                    ->where('id', '!=', $manager->id)
                    ->count(),

                'pending_count' => Conge::where('statut_conge_id', 1)
                    ->whereHas('user', function ($q) use ($manager) {
                        $q->where('departement_id', $manager->departement_id);
                    })
                    ->count(),
            ]
        ]);
    }

    /*
    | APPROVE / REJECT LEAVE REQUEST
    */
    public function updateStatus(Request $request, $id)
    {
        $request->validate([
            'statut_id' => 'required|in:2,3',
            'commentaire_manager' => 'nullable|string|max:255',
        ]);

        $manager = Auth::user();

        $conge = Conge::with('user')->findOrFail($id);

        /*
        | Security: only same department
        */
        if ($conge->user->departement_id !== $manager->departement_id) {
            return response()->json([
                'message' => 'Unauthorized action'
            ], 403);
        }

        /*
        | Prevent re-processing already handled requests
        */
        if ($conge->statut_conge_id != 1) {
            return response()->json([
                'message' => 'This request has already been processed'
            ], 400);
        }

        /*
        | Update leave status
        */
        $conge->update([
            'statut_conge_id' => $request->statut_id,
            'commentaire_manager' => $request->commentaire_manager,
            'approver_id' => $manager->id,
            'approved_at' => now(),
        ]);

        Historique::log(
            $request->statut_id == 2
                ? 'Congé approuvé par manager'
                : 'Congé rejeté par manager',
            'Conge',
            $conge->id
        );

        return response()->json([
            'message' => $request->statut_id == 2
                ? 'Leave request approved'
                : 'Leave request rejected',
            'conge' => $conge
        ]);
    }

    /*
    | GET TEAM MEMBERS
    */
    public function getTeam()
    {
        $manager = Auth::user();

        return response()->json([
            'team' => User::where('departement_id', $manager->departement_id)
                ->where('id', '!=', $manager->id)
                ->get()
        ]);
    }

    /*
    | FILTER TEAM REQUESTS BY STATUS 
    */
    public function teamRequestsByStatus($statusId)
    {
        $manager = Auth::user();

        return response()->json(
            Conge::where('statut_conge_id', $statusId)
                ->whereHas('user', function ($q) use ($manager) {
                    $q->where('departement_id', $manager->departement_id);
                })
                ->with(['user', 'typeConge', 'statutConge'])
                ->latest()
                ->get()
        );
    }
}