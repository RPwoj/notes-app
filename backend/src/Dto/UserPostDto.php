<?php
namespace App\Dto;

use Symfony\Component\Validator\Constraints as Assert;

class UserPostDto {
    #[Assert\NotBlank(message: 'Password field cannot be empty.')]
    #[Assert\Length(min: 8, max: 128)]
    #[Assert\Regex(
        pattern: '/^(?=.*\p{L})(?=.*\p{N})(?=.*[\p{P}\p{S}]).+$/u',
        message: 'Password must contain a letter, a number, and a special character.',
    )]
    public ?string $password = null;

    #[Assert\Email(
        message: 'The email {{ value }} is not a valid email.',
    ), 
    Assert\NotBlank(
        message: 'Email field cannot be empty.',
    )]
    public $email;
}