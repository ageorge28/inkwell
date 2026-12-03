<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\StoryResource;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\Request;

class ProfileController extends Controller
{
    public function show(Request $request, User $user)
    {
        $user->loadCount(['followers', 'following', 'stories as stories_count' => fn($q) => $q->published(),]);

        if ($viewer = $request->user()) {
            $user->loadExists([
                'followers as is_following' =>
                fn($q) => $q->where('users.id', $viewer->id)
            ]);
        }
        return new UserResource($user);
    }

    public function stories(User $user)
    {
        return StoryResource::collection(
            $user->stories()->published()->with(['author', 'tags'])->withCount('comments')->latest('published_at')->paginate(10)
        );
    }
}
