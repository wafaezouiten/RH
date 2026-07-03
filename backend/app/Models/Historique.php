<?php

namespace App\Models;

use Illuminate\Support\Facades\Auth;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Historique extends Model
{
    protected $fillable = [
        'action',
        'date_action',
        'entite',
        'entite_id',
        'utilisateur_id'
    ];

    public static function log($action, $entite, $id)
    {
        self::create([
            'action' => $action,
            'date_action' => now(),
            'entite' => $entite,
            'entite_id' => $id,
            'utilisateur_id' => Auth::id()
        ]);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
