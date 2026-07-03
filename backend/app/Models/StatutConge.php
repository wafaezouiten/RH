<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class StatutConge extends Model
{
    protected $fillable = ['libelle'];

    public function conges()
    {
        return $this->hasMany(Conge::class);
    }
}
