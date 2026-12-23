<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    private const PREVIOUS_TYPES = ['text', 'password', 'number', 'email', 'url'];

    public function up(): void
    {
        $this->allowOnly([...self::PREVIOUS_TYPES, 'cnpj']);
    }

    public function down(): void
    {
        DB::table('credential_parameters')->where('input_type', 'cnpj')->update(['input_type' => 'text']);

        $this->allowOnly(self::PREVIOUS_TYPES);
    }

    /**
     * O Laravel não altera colunas enum no PostgreSQL, onde elas são um varchar com CHECK.
     *
     * @param  list<string>  $types
     */
    private function allowOnly(array $types): void
    {
        if (DB::getDriverName() !== 'pgsql') {
            Schema::table('credential_parameters', function (Blueprint $table) use ($types): void {
                $table->enum('input_type', $types)->change();
            });

            return;
        }

        $list = implode(', ', array_map(fn (string $type): string => "'{$type}'", $types));

        DB::statement('ALTER TABLE credential_parameters DROP CONSTRAINT credential_parameters_input_type_check');
        DB::statement("ALTER TABLE credential_parameters ADD CONSTRAINT credential_parameters_input_type_check CHECK (input_type IN ({$list}))");
    }
};
