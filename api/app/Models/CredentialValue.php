<?php

namespace App\Models;

use App\Models\Concerns\HasPublicUuid;
use Database\Factories\CredentialValueFactory;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Crypt;

/**
 * `value` guarda o conteúdo bruto do banco. Use plainValue() e setPlainValue().
 *
 * @property-read CredentialParameter $parameter
 */
#[Hidden(['value'])]
class CredentialValue extends Model
{
    /** @use HasFactory<CredentialValueFactory> */
    use HasFactory, HasPublicUuid;

    public const MASK = '••••••••';

    /**
     * @return BelongsTo<Credential, $this>
     */
    public function credential(): BelongsTo
    {
        return $this->belongsTo(Credential::class);
    }

    /**
     * @return BelongsTo<CredentialParameter, $this>
     */
    public function parameter(): BelongsTo
    {
        return $this->belongsTo(CredentialParameter::class, 'credential_parameter_id');
    }

    /**
     * Exige o parâmetro associado, que define se o valor é criptografado.
     */
    public function setPlainValue(?string $plainValue): static
    {
        $isEncrypted = $plainValue !== null && $this->parameter->input_type->isSecret();

        $this->is_encrypted = $isEncrypted;
        $this->value = $isEncrypted ? Crypt::encryptString($plainValue) : $plainValue;

        return $this;
    }

    public function plainValue(): ?string
    {
        return $this->is_encrypted && $this->value !== null
            ? Crypt::decryptString($this->value)
            : $this->value;
    }

    public function displayValue(): ?string
    {
        $isMasked = $this->value !== null
            && $this->parameter->input_type->isSecret()
            && config('credentials.mask_secret_values');

        return $isMasked ? self::MASK : $this->plainValue();
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_encrypted' => 'boolean',
        ];
    }
}
