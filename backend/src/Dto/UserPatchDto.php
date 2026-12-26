<?php
namespace App\Dto;

use Symfony\Component\Validator\Constraints as Assert;

class UserPatchDto
{
    #[Assert\Email(
        message: 'The email {{ value }} is not a valid email.',
    )]
    #[Assert\Length(max: 180)]
    public ?string $email;

    #[Assert\Length(min: 8, max: 128)]
    #[Assert\Regex(
        pattern: '/^(?=.*\p{L})(?=.*\p{N})(?=.*[\p{P}\p{S}]).+$/u',
        message: 'Password must contain a letter, a number, and a special character.',
    )]
    public ?string $password;
    
    #[Assert\Length(min: 8, max: 128)]
    public ?string $passwordRepeated;
}