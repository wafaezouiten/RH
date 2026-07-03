<?php

namespace App\Http\Controllers;

use App\Models\Conge;
use App\Models\TypeConge;
use App\Models\Document;
use App\Models\DemandeAttestation;
use App\Models\Historique;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;

class EmployeeController extends Controller
{
    /*
    | DASHBOARD
    */
    public function index()
    {
        $user = Auth::user();

        return response()->json([
            'user' => $user,
            'my_conges' => Conge::where('utilisateur_id', $user->id)
                ->with(['typeConge', 'statutConge'])
                ->latest()
                ->get(),

            'leave_types' => TypeConge::all(),

            'my_attestation_requests' => DemandeAttestation::where('utilisateur_id', $user->id)
                ->latest()
                ->get(),

            'my_documents' => Document::where('utilisateur_id', $user->id)
                ->with('typeDocument')
                ->get()
        ]);
    }

    /*
    | GET ALL CONGES (For "Mes Congés" page)
    */
    public function getConges()
    {
        $user = Auth::user();

        // Calculate "En attente"
        $enAttenteCount = Conge::where('utilisateur_id', $user->id)
            ->where('statut_conge_id', 1) // 1 = En attente
            ->count();

        return response()->json([
            'my_conges' => Conge::where('utilisateur_id', $user->id)
                ->with(['typeConge', 'statutConge'])
                ->latest()
                ->get(),

            'leave_types' => TypeConge::all(),

            'balances' => [
                'payes' => 24.5, // Mocked value
                'rtt' => 8,      // Mocked value
                'en_attente' => $enAttenteCount
            ]
        ]);
    }

    /*
    | CREATE CONGE (status = 1 => En attente)
    */
    public function storeConge(Request $request)
    {
        $request->validate([
            'date_debut' => 'required|date|after_or_equal:today',
            'date_fin' => 'required|date|after:date_debut',
            'type_conge_id' => 'required',
            'motif' => 'nullable|string|max:500',
        ]);

        $conge = Conge::create([
            'utilisateur_id' => Auth::id(),
            'date_debut' => $request->date_debut,
            'date_fin' => $request->date_fin,
            'type_conge_id' => $request->type_conge_id,
            'motif' => $request->motif,
            'statut_conge_id' => 1,
        ]);

        Historique::log('Création demande de congé', 'Conge', $conge->id);


        return response()->json([
            'message' => 'Demande de congé envoyée (En attente)'
        ]);
    }

    /*
    | DELETE CONGE (ONLY IF EN ATTENTE)
    */
    public function destroyConge($id)
    {
        $conge = Conge::where('id', $id)
            ->where('utilisateur_id', Auth::id())
            ->firstOrFail();

        if ($conge->statut_conge_id != 1) {
            return response()->json([
                'message' => 'Impossible de supprimer (déjà traité)'
            ], 403);
        }
        $conge->delete();

        Historique::log('Suppression demande de congé', 'Conge', $conge->id);


        return response()->json([
            'message' => 'Demande supprimée'
        ]);
    }

    /*
    | GET ALL ATTESTATIONS
    */
    public function getAttestations()
    {
        $user = Auth::user();

        return response()->json([
            'my_attestations' => DemandeAttestation::where('utilisateur_id', $user->id)
                ->with('document')
                ->latest()
                ->get()
        ]);
    }

    /*
    | REQUEST ATTESTATION
    */
    public function requestAttestation(Request $request)
    {
        $request->validate([
            'type' => 'required|string'
        ]);

        $attestation = DemandeAttestation::create([
            'utilisateur_id' => Auth::id(),
            'type' => $request->type,
            'statut' => 'en_attente',
        ]);

        Historique::log('Demande attestation créée', 'Attestation', $attestation->id);


        return response()->json([
            'message' => 'Demande envoyée'
        ]);
    }

    /*
    | DOWNLOAD ATTESTATION DOCUMENT
    */
    public function downloadDocument($id)
    {
        $doc = Document::where('utilisateur_id', Auth::id())->findOrFail($id);

        if (!Storage::disk('public')->exists($doc->file_path)) {
            return response()->json([
                'message' => 'File not found'
            ], 404);
        }

        return Storage::disk('public')->download($doc->file_path);
    }

    /*
    | UPLOAD DOCUMENT
    */
    public function uploadDocument(Request $request)
    {
        $request->validate([
            'name' => 'required',
            'file' => 'required|mimes:pdf,jpg,jpeg,png|max:10240',
        ]);

        $path = $request->file('file')->store('documents', 'public');

        $doc = Document::create([
            'name' => $request->name,
            'file_path' => $path,
            'utilisateur_id' => Auth::id(),
            'type_document_id' => null,
        ]);

        Historique::log('Upload document', 'Document', $doc->id);

        return response()->json([
            'message' => 'Document uploaded',
            'document' => $doc
        ]);
    }
}
