<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Conge extends Model
{

    protected $fillable = [
        'date_debut',
        'date_fin',
        'motif',
        'utilisateur_id',
        'type_conge_id',
        'statut_conge_id',
        'approver',
        'approved_at'
    ];

    public function user()
    {
        return $this->belongsTo(User::class, 'utilisateur_id');
    }

    public function typeConge()
    {
        return $this->belongsTo(TypeConge::class, 'type_conge_id');
    }

    public function statutConge()
    {
        return $this->belongsTo(StatutConge::class, 'statut_conge_id');
    }
}
