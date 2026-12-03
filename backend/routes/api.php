<?php

use App\Http\Controllers\Api\{
    AuthController,
    BillingController,
    BookmarkController,
    ClapController,
    CommentController,
    FollowController,
    PlanController,
    ProfileController,
    StoryController,
    SubscriptionController,
    TagController,
    UploadController,
    WebhookController
};
use Illuminate\Support\Facades\Route;

// ---- Public (guests) ----

Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:10,1');
Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:5,1');
// brute-force protection
Route::get('/plans', [PlanController::class, 'index']);
Route::get('/tags', [TagController::class, 'index']);
Route::post('/webhooks/razorpay', [WebhookController::class, 'razorpay']); // protected by signature, not login

// ---- Public, but we recognise the user if a token is sent ----
Route::middleware('optional.auth')->group(function () {
    Route::get('/stories', [StoryController::class, 'index']);
    Route::get('/stories/{story:slug}', [StoryController::class, 'show'])->middleware('story.access')->name('stories.show');
    Route::get('/stories/{story:slug}/comments', [CommentController::class, 'index']);
    Route::get('/users/{user:username}', [ProfileController::class, 'show']);
    Route::get('/users/{user:username}/stories', [ProfileController::class, 'stories']);
});
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::post('/uploads/image', [UploadController::class, 'image'])->middleware('throttle:20,1');

    // Writing 
    Route::get('/my/stories', [StoryController::class, 'mine']);
    Route::post('/my/stories', [StoryController::class, 'store']);
    Route::get('/my/stories/{story}', [StoryController::class, 'edit'])->name('my.stories.show');
    Route::put('/my/stories/{story}', [StoryController::class, 'update']);
    Route::delete('/my/stories/{story}', [StoryController::class, 'destroy']);
    // Engagement 
    Route::post('/stories/{story:slug}/clap', [ClapController::class, 'store'])->middleware('throttle:60,1');
    Route::post('/stories/{story:slug}/comments', [CommentController::class, 'store']);
    Route::delete('/comments/{comment}', [CommentController::class, 'destroy']);
    Route::post('/stories/{story:slug}/bookmark', [BookmarkController::class, 'toggle']);
    Route::get('/reading-list', [BookmarkController::class, 'index']);
    Route::post('/users/{user:username}/follow', [FollowController::class, 'toggle']);
    Route::get('/feed', [FollowController::class, 'feed']);
    // Membership 
    Route::post('/subscription/checkout', [SubscriptionController::class, 'checkout']);
    Route::post('/subscription/verify', [SubscriptionController::class, 'verify']);
    Route::get('/subscription', [SubscriptionController::class, 'show']);
    Route::get('/billing', [BillingController::class, 'index']);
    Route::get('/billing/{payment}', [BillingController::class, 'show']);
});
