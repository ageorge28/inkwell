<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\StoryResource;
use App\Models\Story;
use App\Models\User;
use Illuminate\Http\Request;

class FollowController extends Controller
{
    public function toggle(Request $request, User $user)
    {
        abort_if($request->user()->id === $user->id, 422, 'You cannot follow yourself.');
        $result = $request->user()->following()->toggle($user->id);
        return ['following' => count($result['attached']) > 0, 'followers_count' => $user->followers()->count()];
    }
    public function feed(Request $request)
    {
        $authorIds = $request->user()->following()->pluck('users.id');
        $stories = Story::published()->whereIn('user_id', $authorIds)->with(['author', 'tags'])->withCount('comments')->latest('published_at')->paginate(10);
        return StoryResource::collection($stories);
    }
}