<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Absence extends Model
{
    protected $fillable = [
        'utilisateur_id',
        'date_debut',
        'date_fin',
        'motif',
        'is_justified',
        'document_id'
    ];

    protected $casts = [
        'is_justified' => 'boolean',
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
