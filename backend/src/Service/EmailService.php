<?php
namespace App\Service;

use Symfony\Component\Mailer\MailerInterface;
use Symfony\Component\Mime\Email;

class EmailService
{
    private MailerInterface $mailer;
    public function __construct(MailerInterface $mailer)
    {
        $this->mailer = $mailer;
    }

    public function sendEmail(
        string $to,
        string $subject,
        string $text,
        string $confirmationUrl,
        string $buttonText
    ): void
    {
        $templatePath = dirname(__DIR__, 2) . '/templates/mail.html';
        $template = file_get_contents($templatePath);
        if ($template === false) {
            throw new \RuntimeException(sprintf('Unable to read email template at "%s".', $templatePath));
        }

        $body = strtr($template, [
            '{{ text }}' => htmlspecialchars($text, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'),
            '{{ confirmation_url }}' => htmlspecialchars($confirmationUrl, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'),
            '{{ btn-text }}' => htmlspecialchars($buttonText, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'),
        ]);

        $email = (new Email())
            ->from('no-reply@ytq.pl')
            ->to(getenv('TEST_EMAIL') ?: $to)
            ->subject($subject)
            ->html($body);

        $this->mailer->send($email);

    }
}
