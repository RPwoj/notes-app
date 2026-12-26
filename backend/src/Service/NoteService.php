<?php
namespace App\Service;

use Doctrine\ORM\EntityManagerInterface;
use App\Entity\Note;
use App\Dto\NotePostDto;
use App\Dto\NoteUpdateDto;
use DateTime;
use DateTimeZone;
use Symfony\Component\Validator\Validator\ValidatorInterface;
use App\Entity\User;

class NoteService
{
    private const MAX_NOTES_PER_USER = 10;

    private EntityManagerInterface $entityManager;
    private ValidatorInterface $validator;

    public function __construct(EntityManagerInterface $entityManager, ValidatorInterface $validator)
    {
        $this->entityManager = $entityManager;
        $this->validator = $validator;
    }

    public function getNotes(User $user): array
    {
        $result = [];

        $notes = $this->entityManager->getRepository(Note::class)->findBy(['owner' => $user]);

        foreach($notes as $note) {
            $result[] = [
                'id' => $note->getId(),
                'title' => $note->getTitle(),
                'excerpt' => $note->getExcerpt(),
                'created' => $note->getCreated(),
                'edited' => $note->getEdited(),
                'favorite' => $note->isFavorite(),
            ];
        }

        return $result;
    }

    public function getNote(int $id): ?Note
    {
        return $this->entityManager->getRepository(Note::class)->find($id);
    }

    public function createNote(User $user, NotePostDto $dto): array
    {
        $noteCount = $this->entityManager->getRepository(Note::class)->count(['owner' => $user]);
        if ($noteCount >= self::MAX_NOTES_PER_USER) {
            return [
                'success' => false,
                'errorCode' => 'note_limit_reached',
                'message' => sprintf('You can have at most %d notes.', self::MAX_NOTES_PER_USER),
            ];
        }

        $datetime = new DateTime('now', new DateTimeZone('Europe/Warsaw'));
        $note = new Note();
        $note->setTitle($dto->title);
        $note->setContent($dto->content);
        $note->setCreated($datetime);
        $note->setEdited($datetime);
        $note->setOwner($user);

        $this->entityManager->persist($note);
        $this->entityManager->flush();

        return [
            'success' => true,
            'id' => $note->getId(),
        ];
    }

    public function updateNote(Note $note, NoteUpdateDto $dto): array
    {
        $datetime = new DateTime('now', new DateTimeZone('Europe/Warsaw'));
        $updated = false;

        $currentTitle = $note->getTitle();
        $currentContent = $note->getContent();

        $errors = $this->validator->validate($dto);

        if (count($errors) > 0) {
            $formattedErrors = [];

            foreach ($errors as $error) {
                $formattedErrors[] = $error->getMessage();
            }

            $result = [
                'success' => false,
                'message' => 'The submitted note is invalid.',
                'errors' => $formattedErrors,
            ];

            return $result;
        }

        if ($dto->title !== null) {
            if ($currentTitle != $dto->title) {
                $note->setTitle($dto->title);
                $updated = true;
            }
        }

        if ($dto->content !== null) {
            if ($currentContent !== $dto->content) {
                $note->setContent($dto->content);
                $updated = true;
            }
        }

        if ($updated) {
            $note->setEdited($datetime);
            $this->entityManager->persist($note);
            $this->entityManager->flush();
            return [
                'success' => true,
                'note' => [
                    'id' => $note->getId(),
                    'title' => $note->getTitle(),
                    'excerpt' => $note->getExcerpt(),
                ],
            ];
        } else {
            return [
                'success' => false,
                'message' => 'No changes were made to the note.',
                'errors' => ['No changes were made to the note.'],
            ];
        }
    }

    public function favoriteNote(Note $note, ?bool $favorite = null): array
    {
        $newFavorite = $favorite === null ? !$note->isFavorite() : $favorite;
        $note->setFavorite($newFavorite);

        $this->entityManager->persist($note);
        $this->entityManager->flush();

        return [
            'success' => true,
            'favorite' => $note->isFavorite(),
        ];
    }

    public function deleteNote(Note $note): array
    {
        $this->entityManager->remove($note);
        $this->entityManager->flush();

        return [
            'success' => true,
        ];
    }
}
