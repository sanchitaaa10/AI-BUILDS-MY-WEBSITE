<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\BusinessController;
use App\Http\Controllers\Api\WebsiteController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// Public Authentication Routes
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Public Website Showcase Route
Route::get('/public/websites/{slug}', [WebsiteController::class, 'publicShow']);

// Protected User Routes (Sanctum)
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', [AuthController::class, 'user']);
    Route::post('/logout', [AuthController::class, 'logout']);

    // Business Management
    Route::get('/businesses', [BusinessController::class, 'index']);
    Route::post('/businesses', [BusinessController::class, 'store']);
    Route::get('/businesses/{id}', [BusinessController::class, 'show']);
    Route::post('/businesses/{id}/documents', [BusinessController::class, 'uploadDocument']);
    Route::post('/businesses/{id}/research', [BusinessController::class, 'conductResearch']);
    Route::get('/businesses/{id}/conflicts', [BusinessController::class, 'getConflicts']);
    Route::post('/conflicts/{id}/resolve', [BusinessController::class, 'resolveConflict']);

    // Website Generation & Management
    Route::get('/websites', [WebsiteController::class, 'index']);
    Route::post('/businesses/{id}/generate', [WebsiteController::class, 'generate']);
    Route::get('/websites/{id}', [WebsiteController::class, 'show']);
    Route::put('/websites/{id}', [WebsiteController::class, 'update']);
    Route::put('/sections/{id}', [WebsiteController::class, 'updateSection']);
    Route::post('/sections/{id}/regenerate', [WebsiteController::class, 'regenerateSection']);
    Route::post('/websites/{id}/publish', [WebsiteController::class, 'publish']);
    Route::post('/websites/{id}/unpublish', [WebsiteController::class, 'unpublish']);
    Route::post('/websites/{id}/versions/{versionId}/restore', [WebsiteController::class, 'restoreVersion']);
});
