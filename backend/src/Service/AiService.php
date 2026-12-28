<?php
namespace App\Service;

use App\Entity\User;
use DateTimeImmutable;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Contracts\HttpClient\HttpClientInterface;

class AiService
{
    private const MAX_SUMMARIES_PER_HOUR = 3;

    public function __construct(
        private readonly NoteService $noteService,
        private readonly HttpClientInterface $httpClient,
        private readonly EntityManagerInterface $entityManager,
        #[Autowire('%env(ANTHROPIC_API_KEY)%')]
        private readonly string $anthropicApiKey,
    ) {
    }

    /**
     * Counts only successful summaries and resets the count after an hour without use.
     *
     * @return array{summary: string}|array{errorCode: string, message: string}
     */
    private function callApi(User $user): array
    {
        $now = new DateTimeImmutable();
        $aiUsed = $user->getAiUsed();
        $lastAiUsage = $user->getLastAiUsage();

        if ($lastAiUsage === null || $lastAiUsage <= $now->modify('-1 hour')) {
            $aiUsed = 0;
        }

        if ($aiUsed >= self::MAX_SUMMARIES_PER_HOUR) {
            return [
                'errorCode' => 'ai_summary_limit_reached',
                'message' => 'You have reached the limit of 3 summaries per hour.',
            ];
        }

        $notes = $this->noteService->getNotes($user);
        $dataToSummary = [
            'titles' => [],
            'count' => count($notes),
        ];
        foreach ($notes as $note) {
            $dataToSummary['titles'][] = $note['title'];
        }

        $httpResponse = $this->httpClient->request('POST', 'https://api.anthropic.com/v1/messages', [
            'headers' => [
                'Authorization' => 'Bearer ' . $this->anthropicApiKey,
                'anthropic-version' => '2026-10-21',
            ],
            'json' => [
                'model' => 'claude-haiku-5-5',
                'max_tokens' => 1024,
                'messages' => [
                    [
                        'role' => 'user',
                        'content' => 'Write how many notes are there and make small summary about them. Notes in json format: ' . json_encode($dataToSummary) . ' Do not use markdown format, just plain text.',
                    ],
                ],
                'stream' => false,
            ],
            'timeout' => 600,
            'max_duration' => 600,
        ]);
        $statusCode = $httpResponse->getStatusCode();
        $responseContent = $httpResponse->getContent(false);

        if ($statusCode >= 400) {
            $errorResponse = json_decode($responseContent, true);
            $errorDetails = is_array($errorResponse) ? ($errorResponse['error'] ?? null) : null;
            $errorMessage = is_array($errorDetails) && is_string($errorDetails['message'] ?? null)
                ? $errorDetails['message']
                : $responseContent;

            throw new \RuntimeException(sprintf(
                'Anthropic API returned HTTP %d: %s',
                $statusCode,
                $errorMessage,
            ));
        }

        $response = json_decode($responseContent, true, 512, JSON_THROW_ON_ERROR);

        foreach ($response['content'] ?? [] as $content) {
            if (($content['type'] ?? null) === 'text' && is_string($content['text'] ?? null)) {
                $user->setAiUsed($aiUsed + 1);
                $user->setLastAiUsage(new DateTimeImmutable());
                $this->entityManager->flush();

                return ['summary' => $content['text']];
            }
        }

        throw new \UnexpectedValueException('Anthropic response did not contain summary text.');
    }

    public function makeSummary(User $user): array
    {
        return $this->callApi($user);
    }
}