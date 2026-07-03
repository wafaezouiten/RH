<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;

class DemandeAttestation extends Model
{
    use HasFactory;
    protected $fillable = [
        'utilisateur_id', 
        'type',    
        'statut',   
        'document_id' 
        
    ];

    public function user()
    {
        return $this->belongsTo(User::class, 'utilisateur_id');
    }

    public function document()
    {
        return $this->belongsTo(Document::class, 'document_id');
    }
}