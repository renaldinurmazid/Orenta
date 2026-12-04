<?php

namespace App\Exceptions;

use RuntimeException;

/**
 * A failed call to the Fonnte API. Transient failures (network, 5xx, 429) are
 * worth retrying; permanent ones (bad token, rejected number) are not.
 */
class FonnteException extends RuntimeException
{
    private function __construct(string $message, public readonly bool $permanent)
    {
        parent::__construct($message);
    }

    public static function transient(string $message): self
    {
        return new self($message, false);
    }

    public static function permanent(string $message): self
    {
        return new self($message, true);
    }
}
