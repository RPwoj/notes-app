<?php

namespace App\Controller;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\HttpFoundation\Request;
use App\Dto\NoteUpdateDto;
use App\Entity\User;
use App\Service\NoteService;
use App\Service\AiService;
use App\Dto\NotePostDto;
use Symfony\Component\Validator\Validator\ValidatorInterface;
use App\Http\ApiResponse;
use Symfony\Contracts\HttpClient\Exception\ExceptionInterface as HttpClientException;

final class NoteController extends AbstractController
{
    #[Route('/note',  methods: ['GET'])]
    public function index(NoteService $noteService): JsonResponse
    {
        $user = $this->getUser();
        if (!$user instanceof User) {
            return ApiResponse::error('unauthorized', 'Authentication required.', 401);
        }

        $result = $noteService->getNotes($user);

        return ApiResponse::success($result);
    }

    #[Route('/note/{id}',  methods: ['GET'])]
    public function show(int $id, NoteService $noteService): JsonResponse
    {
        $result = $noteService->getNote($id);

        if (!$result) {
            return ApiResponse::error('not_found', 'Note not found.', 404);
        }

        $this->denyAccessUnlessGranted('view', $result);

        return ApiResponse::success([
            'id' => $result->getId(),
            'title' => $result->getTitle(),
            'content' => $result->getContent(),
            'created' => $result->getCreated(),
            'edited' => $result->getEdited(),
            'favorite' => $result->isFavorite(),
        ]);
    }

    #[Route('/note',  methods: ['POST'])]
    public function create(Request $request, NoteService $noteService, ValidatorInterface $validator): JsonResponse
    {
        $data = json_decode($request->getContent(), true);
        $user = $this->getUser();

        if (!$user instanceof User) {
            return ApiResponse::error('unauthorized', 'Authentication required.', 401);
        }

        if (!is_array($data)) {
            return ApiResponse::error('invalid_json', 'Invalid JSON.', 400);
        }

        $dto = new NotePostDto();
        $dto->title = $data['title'] ?? null;
        $dto->content = $data['content'] ?? '';
        $errors = $validator->validate($dto);

        if (count($errors) > 0) {
            $formattedErrors = [];

            foreach ($errors as $error) {
                $formattedErrors[] = $error->getMessage();
            }

            return ApiResponse::error('validation_failed', 'The submitted note is invalid.', 400, $formattedErrors);
        }

        $result = $noteService->createNote($user, $dto);
        
        if (!$result['success']) {
            if (($result['errorCode'] ?? null) === 'note_limit_reached') {
                return ApiResponse::error('note_limit_reached', $result['message'], 409);
            }

            return ApiResponse::error('create_failed', 'Unable to create note.', 500);
        }

        return ApiResponse::success([
            'id' => $result['id'],
        ], 201);
    }

    #[Route('/note/{id}',  methods: ['PATCH'])]
    public function update(int $id, Request $request, NoteService $noteService): JsonResponse
    {
        $data = json_decode($request->getContent(), true);

        if (!is_array($data)) {
            return ApiResponse::error('invalid_json', 'Invalid JSON.', 400);
        }

        $note = $noteService->getNote($id);
        if(!$note) {
            return ApiResponse::error('not_found', 'Note not found.', 404);
        }

        $this->denyAccessUnlessGranted('edit', $note);
        
        $noteUpdateDto = new NoteUpdateDto();
        $noteUpdateDto->title = (array_key_exists('title', $data)) ? $data['title'] : null;
        $noteUpdateDto->content = (array_key_exists('content', $data)) ? $data['content'] : null;

        $result = $noteService->updateNote($note, $noteUpdateDto);
        
        if (!$result['success']) {
            return ApiResponse::error(
                'update_failed',
                $result['message'] ?? 'Unable to update note.',
                400,
                $result['errors'] ?? [],
            );
        }

        return ApiResponse::success([
            'message' => 'Note updated successfully.',
            'note' => $result['note'],
        ]);
    }

    #[Route('/note/{id}/favorite',  methods: ['PATCH'])]
    public function favorite(int $id, Request $request, NoteService $noteService): JsonResponse
    {
        $data = json_decode($request->getContent(), true);
        
        if (!is_array($data)) {
            return ApiResponse::error('invalid_json', 'Invalid JSON.', 400);
        }

        $note = $noteService->getNote($id);
        if (!$note) {
            return ApiResponse::error('not_found', 'Note not found.', 404);
        }

        $this->denyAccessUnlessGranted('edit', $note);

        if (array_key_exists('favorite', $data) && !is_bool($data['favorite'])) {
            return ApiResponse::error('validation_failed', 'Field favorite must be a boolean.', 400);
        }

        $favorite = $data['favorite'] ?? null;

        $result = $noteService->favoriteNote($note, $favorite);

        if ($result['success']) {
            return ApiResponse::success([
                'favorite' => $result['favorite'],
            ]);
        }

        return ApiResponse::error('favorite_failed', 'Unable to update favorite status.', 400);
    }

    #[Route('/note/{id}',  methods: ['DELETE'])]
    public function delete(int $id, NoteService $noteService): JsonResponse
    {
        $note = $noteService->getNote($id);

        if(!$note) {
            return ApiResponse::error('not_found', 'Note not found.', 404);
        }

        $this->denyAccessUnlessGranted('delete', $note);

        $result = $noteService->deleteNote($note);

        if ($result['success']) {
            return ApiResponse::success([
                'message' => 'Note (id=' . $id . '), successfully deleted.',
            ]);
        } else {
            return ApiResponse::error('delete_failed', 'Unable to delete note.', 500);
        }
    }

    #[Route('/notes-summary', methods: ['POST'])]
    public function aiSummary(AiService $aiService): JsonResponse
    {
        $user = $this->getUser();
        if (!$user instanceof User) {
            return ApiResponse::error('unauthorized', 'Authentication required.', 401);
        }

        try {
            $result = $aiService->makeSummary($user);

            if (($result['errorCode'] ?? null) === 'ai_summary_limit_reached') {
                return ApiResponse::error($result['errorCode'], $result['message'], 429);
            }

            return ApiResponse::success($result);
        } catch (HttpClientException|\RuntimeException|\UnexpectedValueException|\JsonException) {
            return ApiResponse::error('summary_unavailable', 'Unable to generate a summary right now.', 502);
        }
    }
}
