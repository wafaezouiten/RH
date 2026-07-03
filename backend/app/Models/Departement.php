<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Departement extends Model
{
    protected $fillable = ['nom'];

    public function users()
    {
        return $this->hasMany(User::class , 'departement_id');
    }
}
