<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('conges', function (Blueprint $table) {
            $table->id();
            $table->date('date_debut');
            $table->date('date_fin');
            $table->text('motif')->nullable();

            $table->foreignId('utilisateur_id')->constrained()->cascadeOnDelete();
            $table->foreignId('type_conge_id')->constrained('type_conges');
            $table->foreignId('statut_conge_id')->constrained('statut_conges');

            $table->integer('approver')->nullable();
            $table->date('approved_at')->nullable();

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('conges');
    }
};
