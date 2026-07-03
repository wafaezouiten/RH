<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class StatusAndTypeSeeder extends Seeder
{
    public function run(): void
    {
        // 1. STATUT_CONGES - Using updateOrInsert to avoid duplicates
        $statuses = [
            ['id' => 1, 'libelle' => 'En attente'],
            ['id' => 2, 'libelle' => 'Approuvé'],
            ['id' => 3, 'libelle' => 'Refusé'],
        ];

        foreach ($statuses as $status) {
            DB::table('statut_conges')->updateOrInsert(['id' => $status['id']], $status);
        }

        // 2. TYPE_CONGES - Using updateOrInsert
        $types = [
            ['id' => 1, 'name' => 'Congé Annuel', 'description' => 'Congés payés réguliers'],
            ['id' => 2, 'name' => 'Maladie', 'description' => 'Nécessite un certificat médical'],
            ['id' => 3, 'name' => 'Sans Solde', 'description' => 'Congé non rémunéré'],
        ];

        foreach ($types as $type) {
            DB::table('type_conges')->updateOrInsert(['id' => $type['id']], $type);
        }
    }
}