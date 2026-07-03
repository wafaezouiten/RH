<?php

namespace Database\Seeders;

use App\Models\Role;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class RoleSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        Role::insert([
            [
                'name' => 'Admin',
                'description' => 'Accès complet au système',
                'responsabilite' => 'Gérer les utilisateurs et les paramètres',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'name' => 'RH',
                'description' => 'Ressources humaines',
                'responsabilite' => 'Gérer les employés et les absences',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'name' => 'Manager',
                'description' => 'Responsable d’équipe',
                'responsabilite' => 'Valider les demandes et gérer les équipes',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'name' => 'Employé',
                'description' => 'Utilisateur standard',
                'responsabilite' => 'Faire des demandes et consulter son profil',
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ]);
    }
}
