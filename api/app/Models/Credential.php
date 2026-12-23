<?php

namespace App\Models;

use App\Models\Concerns\HasPublicUuid;
use Database\Factories\CredentialFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property-read Provider $provider
 */
#[Fillable(['description', 'service_type', 'active'])]
class Credential extends Model
{
    /** @use HasFactory<CredentialFactory> */
    use HasFactory, HasPublicUuid;

    /**
     * Relações necessárias para montar a resposta da API sem N+1.
     *
     * @var list<string>
     */
    public const RESPONSE_RELATIONS = ['provider', 'credentialValues.parameter'];

    /**
     * @var array<string, mixed>
     */
    protected $attributes = [
        'active' => true,
    ];

    /**
     * @return BelongsTo<Provider, $this>
     */
    public function provider(): BelongsTo
    {
        return $this->belongsTo(Provider::class);
    }

    /**
     * @return HasMany<CredentialValue, $this>
     */
    public function credentialValues(): HasMany
    {
        return $this->hasMany(CredentialValue::class);
    }

    /**
     * @param  Builder<Credential>  $query
     */
    #[Scope]
    protected function descriptionContains(Builder $query, string $term): void
    {
        $query->whereRaw("LOWER(description) LIKE ? ESCAPE '!'", [self::likePattern($term)]);
    }

    /**
     * @param  Builder<Credential>  $query
     */
    #[Scope]
    protected function providerNameContains(Builder $query, string $term): void
    {
        $query->whereHas('provider', fn (Builder $query) => $query
            ->whereRaw("LOWER(name) LIKE ? ESCAPE '!'", [self::likePattern($term)]));
    }

    /**
     * Escapa os curingas para que `%` e `_` sejam buscados literalmente.
     */
    private static function likePattern(string $term): string
    {
        return '%'.str_replace(['!', '%', '_'], ['!!', '!%', '!_'], mb_strtolower($term)).'%';
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'active' => 'boolean',
        ];
    }
}
