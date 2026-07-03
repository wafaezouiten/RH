<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Role;
use App\Models\Departement;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call([
            RoleSeeder::class,
            StatusAndTypeSeeder::class,
        ]);

        $dept = Departement::firstOrCreate(['nom' => 'Direction Generale']);

        $roles = Role::all()->keyBy('name');

        $usersData = [
            [
                'name' => 'Admin',
                'prenom' => 'Super',
                'email' => 'admin@elan.com',
                'role_id' => $roles['Admin']->id,
            ],
            [
                'name' => 'RH',
                'prenom' => 'Manager',
                'email' => 'rh@elan.com',
                'role_id' => $roles['RH']->id,
            ],
            [
                'name' => 'Manager',
                'prenom' => 'Team',
                'email' => 'manager@elan.com',
                'role_id' => $roles['Manager']->id,
            ],
            [
                'name' => 'Employee',
                'prenom' => 'Basic',
                'email' => 'employee@elan.com',
                'role_id' => $roles['Employee']->id,
            ]
        ];

        foreach ($usersData as $userData) {
            User::firstOrCreate(
                ['email' => $userData['email']],
                [
                    'name' => $userData['name'],
                    'prenom' => $userData['prenom'],
                    'password' => Hash::make('password123'),
                    'role_id' => $userData['role_id'],
                    'departement_id' => $dept->id,
                ]
            );
        }
    }
}
