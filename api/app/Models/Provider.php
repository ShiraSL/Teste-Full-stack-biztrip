<?php

namespace App\Models;

use App\Models\Concerns\HasPublicUuid;
use Database\Factories\ProviderFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['name', 'slug', 'logo', 'service_type', 'active'])]
class Provider extends Model
{
    /** @use HasFactory<ProviderFactory> */
    use HasFactory, HasPublicUuid;

    /**
     * @var array<string, mixed>
     */
    protected $attributes = [
        'active' => true,
    ];

    /**
     * @return HasMany<ProviderServiceType, $this>
     */
    public function serviceTypes(): HasMany
    {
        return $this->hasMany(ProviderServiceType::class);
    }

    /**
     * @return HasMany<CredentialParameter, $this>
     */
    public function parameters(): HasMany
    {
        return $this->hasMany(CredentialParameter::class)->orderBy('sort_order')->orderBy('id');
    }

    /**
     * @return HasMany<Credential, $this>
     */
    public function credentials(): HasMany
    {
        return $this->hasMany(Credential::class);
    }

    /**
     * Tipo principal seguido dos tipos adicionais cadastrados.
     *
     * @return list<string>
     */
    public function supportedServiceTypes(): array
    {
        $additional = $this->serviceTypes
            ->sortBy('id')
            ->map(fn (ProviderServiceType $serviceType): string => $serviceType->service_type)
            ->all();

        return array_values(array_unique([$this->service_type, ...$additional]));
    }

    /**
     * @param  Builder<Provider>  $query
     */
    #[Scope]
    protected function supportingServiceType(Builder $query, string $serviceType): void
    {
        $query->where(fn (Builder $query) => $query
            ->where('service_type', $serviceType)
            ->orWhereHas('serviceTypes', fn (Builder $query) => $query->where('service_type', $serviceType)));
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
