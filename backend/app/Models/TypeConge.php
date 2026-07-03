<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class TypeConge extends Model
{
    protected $fillable = ['name', 'description'];

    public function conges()
    {
        return $this->hasMany(Conge::class);
    }
}
