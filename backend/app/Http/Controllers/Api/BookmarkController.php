<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\StoryResource;
use App\Models\Story;
use Illuminate\Http\Request;

class BookmarkController extends Controller
{
    public function toggle(Request $request, Story $story)
    {
        abort_unless($story->isPublished(), 404);

        $result = $request->user()->bookmarks()->toggle($story->id);

        // adds if missing, removes if present 
        return ['bookmarked' => count($result['attached']) > 0];
    }
    public function index(Request $request)
    {
        $stories = $request->user()->bookmarks()->published()->with(['author', 'tags'])->withCount('comments')->latest('bookmarks.created_at')->paginate(10);
        return StoryResource::collection($stories);
    }
}
