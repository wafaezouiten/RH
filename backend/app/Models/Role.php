<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Role extends Model
{
    protected $fillable = ['name', 'description', 'responsabilite'];

    public function user()
    {
        return $this->hasMany(User::class);
    }
}
