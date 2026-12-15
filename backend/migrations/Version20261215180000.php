<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261215180000 extends AbstractMigration
{
    private const EMAIL = 'test@ytq.pl';
    private const PASSWORD_HASH = '$2y$10$N6p27iloS/4JHEoGKbJy3./hz4MXVR1xnIUz/wpgaPZ1oxm7adwNi';

    public function getDescription(): string
    {
        return 'Seed the protected test account';
    }

    public function up(Schema $schema): void
    {
        $this->addSql(
            'INSERT INTO user (email, roles, password, confirmation_token, pending_email, is_confirmed)
            SELECT ?, ?, ?, NULL, NULL, 1
            WHERE NOT EXISTS (SELECT 1 FROM user WHERE email = ?)',
            [self::EMAIL, '[]', self::PASSWORD_HASH, self::EMAIL],
        );
    }

    public function down(Schema $schema): void
    {
        $this->addSql(
            'DELETE FROM user WHERE email = ? AND password = ?',
            [self::EMAIL, self::PASSWORD_HASH],
        );
    }
}
