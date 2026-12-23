<?php

namespace App\Models;

use App\Enums\InputType;
use App\Models\Concerns\HasPublicUuid;
use Database\Factories\CredentialParameterFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property InputType $input_type
 * @property bool $required
 * @property int $sort_order
 */
#[Fillable(['title', 'description', 'input_type', 'required', 'sort_order'])]
class CredentialParameter extends Model
{
    /** @use HasFactory<CredentialParameterFactory> */
    use HasFactory, HasPublicUuid;

    /**
     * @return BelongsTo<Provider, $this>
     */
    public function provider(): BelongsTo
    {
        return $this->belongsTo(Provider::class);
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'input_type' => InputType::class,
            'required' => 'boolean',
            'sort_order' => 'integer',
        ];
    }
}
