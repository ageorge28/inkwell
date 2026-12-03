<?php

namespace App\Http\Middleware;

use App\Models\Story;
use Closure;
use Illuminate\Http\Request;

class StoryAccess
{
    public function handle(Request $request, Closure $next)
    {
        $story = $request->route('story');
        if (! $story instanceof Story) {
            $story = Story::where('slug', $story)->firstOrFail();
        }
        $user = $request->user();
        $isAuthor = $user && $user->id === $story->user_id;
        // Drafts and future-scheduled stories exist only for their author. 
        abort_unless($isAuthor || $story->isPublished(), 404);
        $fullAccess = $story->access === 'free' || $isAuthor || ($user && $user->hasActivePremium());
        $request->attributes->set('full_access', $fullAccess);
        return $next($request);
    }
}
