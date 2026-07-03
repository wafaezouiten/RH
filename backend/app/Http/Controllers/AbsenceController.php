<?php

namespace App\Http\Controllers;

use App\Models\Absence;
use App\Models\Historique;
use Illuminate\Http\Request;

class AbsenceController extends Controller
{
    /*
    |----------------------------------------
    | HR Endpoints
    |----------------------------------------
    */
    public function getAbsencesHr()
    {
        return response()->json(
            \App\Models\Absence::with(['user', 'document'])->orderBy('date_debut', 'desc')->get()
        );
    }

    public function storeAbsence(Request $request)
    {
        $request->validate([
            'utilisateur_id' => 'required|exists:utilisateurs,id',
            'date_debut' => 'required|date',
            'date_fin' => 'required|date|after_or_equal:date_debut',
            'motif' => 'nullable|string',
            'is_justified' => 'boolean'
        ]);

        $absence = Absence::create([
            'utilisateur_id' => $request->utilisateur_id,
            'date_debut' => $request->date_debut,
            'date_fin' => $request->date_fin,
            'motif' => $request->motif,
            'is_justified' => $request->is_justified ?? false
        ]);

        Historique::log('Création absence', 'Absence', $absence->id);

        return response()->json([
            'message' => 'Absence declared successfully',
            'absence' => $absence->load('user')
        ]);
    }

    public function updateAbsence(Request $request, $id)
    {
        $absence = Absence::findOrFail($id);

        $request->validate([
            'utilisateur_id' => 'required|exists:utilisateurs,id',
            'date_debut' => 'required|date',
            'date_fin' => 'required|date|after_or_equal:date_debut',
            'motif' => 'nullable|string',
            'is_justified' => 'boolean'
        ]);

        $absence->update([
            'utilisateur_id' => $request->utilisateur_id,
            'date_debut' => $request->date_debut,
            'date_fin' => $request->date_fin,
            'motif' => $request->motif,
            'is_justified' => $request->is_justified ?? false
        ]);
        Historique::log('Modification absence', 'Absence', $absence->id);

        return response()->json([
            'message' => 'Absence updated successfully',
            'absence' => $absence->load('user')
        ]);
    }

    public function deleteAbsence($id)
    {
        $absence = Absence::findOrFail($id);
        $absence->delete();
        Historique::log('Suppression absence', 'Absence', $absence->id);

        return response()->json([
            'message' => 'Absence deleted successfully'
        ]);
    }

    /*
    |----------------------------------------
    | Employee Endpoints
    |----------------------------------------
    */
    public function getMyAbsences()
    {
        $user = \Illuminate\Support\Facades\Auth::user();
        return response()->json([
            'absences' => \App\Models\Absence::with('document')
                            ->where('utilisateur_id', $user->id)
                            ->orderBy('date_debut', 'desc')
                            ->get()
        ]);
    }

    public function justifyAbsence(Request $request, $id)
    {
        $user = \Illuminate\Support\Facades\Auth::user();
        $absence = \App\Models\Absence::where('utilisateur_id', $user->id)->findOrFail($id);

        $request->validate([
            'document_id' => 'required|exists:documents,id'
        ]);

        $absence->update([
            'document_id' => $request->document_id
        ]);
        Historique::log('Justification absence', 'Absence', $absence->id);

        return response()->json([
            'message' => 'Absence justified successfully',
            'absence' => $absence
        ]);
    }
}
