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
        Schema::create('credential_values', function (Blueprint $table) {
            $table->id();
            $table->uuid()->unique();
            $table->foreignId('credential_id')->constrained()->cascadeOnDelete();
            $table->foreignId('credential_parameter_id')->index()->constrained();
            $table->text('value')->nullable();
            $table->boolean('is_encrypted')->default(false);
            $table->timestamps();

            $table->unique(['credential_id', 'credential_parameter_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('credential_values');
    }
};
