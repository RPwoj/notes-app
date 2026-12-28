<?php

namespace App\Controller;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Validator\Validator\ValidatorInterface;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;
use App\Dto\UserPostDto;
use App\Dto\UserPatchDto;
use App\Repository\UserRepository;
use App\Service\UserService;
use App\Service\EmailService;
use App\Entity\User as UserEntity;
use App\Http\ApiResponse;

final class UserController extends AbstractController
{
    public function __construct(
        private ValidatorInterface $validator,
        private UserService $userService,
        private UserRepository $userRepository,
        private UserPasswordHasherInterface $passwordHasher,
        private EmailService $emailService,
        #[Autowire('%env(BACKEND_URL)%')]
        private string $backendUrl,
        #[Autowire('%env(FRONTEND_URL)%')]
        private string $frontendUrl
    ) {
    }

    #[Route('/current-user', methods: ['GET'])]
    public function getUserData(): JsonResponse
    {
        $user = $this->getUser();
        if (!$user instanceof UserEntity) {
            return ApiResponse::error('unauthorized', 'Authentication required.', 401);
        }

        $userData = $this->userService->getUserData($user);

        return ApiResponse::success($userData);
    }

    #[Route('/register', methods: ['POST'])]
    public function create(Request $request): JsonResponse
    {
        $requestData = json_decode($request->getContent(), true);
        if (!is_array($requestData)) {
            return ApiResponse::error('invalid_json', 'Invalid JSON.', 400);
        }

        $honeypot = $requestData['website'] ?? null;
        if ($honeypot !== null && $honeypot !== '') {
            $email = is_string($requestData['email'] ?? null) ? $requestData['email'] : '';

            return ApiResponse::success([
                'id' => null,
                'email' => $email,
                'message' => sprintf('User %s created successfully.', $email),
            ], 201);
        }

        $dto = new UserPostDto();
        $dto->password = $requestData['password'] ?? null;
        $dto->email = $requestData['email'] ?? null;

        $errors = $this->validator->validate($dto);
        $errorsArray = [];
        
        if (count($errors) > 0) {
            foreach($errors as $error) {
                $errorsArray[] = $error->getMessage();
            }

            return ApiResponse::error('validation_failed', 'The submitted account details are invalid.', 400, $errorsArray);
        }
    
        $data = $this->userService->createUser($dto);
        if (!$data['success']) {
            $isConflict = ($data['errorCode'] ?? null) === 'email_exists';
            return ApiResponse::error(
                $isConflict ? 'email_exists' : 'registration_failed',
                $data['message'] ?? 'Unable to create account.',
                $isConflict ? 409 : 500,
            );
        }

        $this->emailService->sendEmail(
            $dto->email,
            'Confirm your account',
            'Please click the button below to confirm your account.',
            rtrim($this->backendUrl, '/') . '/confirm?token=' . rawurlencode($data['confirmationToken']),
            'Confirm Account'
        );

        return ApiResponse::success([
            'id' => $data['id'],
            'email' => $data['email'],
            'message' => $data['message'],
        ], 201);
    }

    #[Route('/confirm', methods: ['GET'])]
    public function confirm(Request $request): Response
    {
        $token = $request->query->get('token');

        if (!$token) {
            return ApiResponse::error('token_required', 'Token is required.', 400);
        }

        $result = $this->userService->confirmUser($token);

        if ($result['success']) {
            return $this->redirect(rtrim($this->frontendUrl, '/') . '/login?confirmed=1');
        } else {
            return ApiResponse::error('confirmation_failed', $result['message'], 400);
        }
    }

    #[Route('/edit-user', methods: ['PATCH'])]
    public function editProfile(Request $request): JsonResponse
    {
        $user = $this->getUser();

        if (!$user instanceof UserEntity) {
            return ApiResponse::error('unauthorized', 'Authentication required.', 401);
        }

        $requestData = json_decode($request->getContent(), true);
        if (!is_array($requestData)) {
            return ApiResponse::error('invalid_json', 'Invalid JSON.', 400);
        }

        $dto = new UserPatchDto();
        $dto->email = $requestData['email'] ?? null;
        $dto->password = $requestData['password'] ?? null;
        $dto->passwordRepeated = $requestData['password-repeated'] ?? null;

        $errors = $this->validator->validate($dto);
        $errorsArray = [];
        
        if (count($errors) > 0) {
            foreach($errors as $error) {
                $errorsArray[] = $error->getMessage();
            }

            return ApiResponse::error('validation_failed', 'The submitted account details are invalid.', 400, $errorsArray);
        }

        $result = $this->userService->editUser($user, $dto);

        if (!empty($result['success'])) {
            if (isset($result['emailConfirmationToken'], $result['pendingEmail'])) {
                $this->emailService->sendEmail(
                    $result['pendingEmail'],
                    'Confirm your new email address',
                    'Please confirm your new email address using the button below.',
                    rtrim($this->backendUrl, '/') . '/confirm?token=' . rawurlencode($result['emailConfirmationToken']),
                    'Confirm email address'
                );
            }

            return ApiResponse::success(['message' => $result['message']]);
        }

        $isProtectedAccount = ($result['errorCode'] ?? null) === 'protected_account';

        return ApiResponse::error(
            $isProtectedAccount ? 'protected_account' : 'update_failed',
            $result['message'] ?? 'Unable to update your account.',
            $isProtectedAccount ? 403 : 400,
        );
    }

    #[Route('/user', methods: ['DELETE'])]
    public function delete(): JsonResponse
    {
        $user = $this->getUser();

        if (!$user instanceof UserEntity) {
            return ApiResponse::error('unauthorized', 'Authentication required.', 401);
        }

        $result = $this->userService->deleteUser($user);

        if (!empty($result['success'])) {
            return ApiResponse::success(['message' => $result['message']]);
        }

        $isProtectedAccount = ($result['errorCode'] ?? null) === 'protected_account';

        return ApiResponse::error(
            $isProtectedAccount ? 'protected_account' : 'delete_failed',
            $result['message'] ?? 'Unable to delete user.',
            $isProtectedAccount ? 403 : 500,
        );
    }

    #[Route('/check-login', methods: ['GET'])]
    public function checkLogin(): JsonResponse
    {
        $user = $this->getUser();

        if (!$user instanceof UserEntity) {
            return ApiResponse::error('unauthorized', 'Authentication required.', 401);
        }

        return ApiResponse::success([
            'authenticated' => true,
            'user' => [
                'id' => $user->getId(),
                'email' => $user->getUserIdentifier(),
            ],
        ]);
    }

    #[Route('/login', methods: ['POST'])]
    public function login(Request $request): JsonResponse
    {
    }

}
