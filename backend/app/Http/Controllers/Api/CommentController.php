<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\CommentResource;
use App\Models\Comment;
use App\Models\Story;
use Illuminate\Http\Request;

class CommentController extends Controller
{
    public function index(Story $story)
    {
        abort_unless($story->isPublished(), 404);
        $all = $story->comments()->with('user')->oldest()->get();
        $all->each(fn($c) => $c->setRelation('replies', $all->where('parent_id', $c->id)->values()));
        return CommentResource::collection($all->whereNull('parent_id')->values());
    }

    public function store(Request $request, Story $story)
    {
        abort_unless($story->isPublished(), 404);

        $data = $request->validate([
            'body' => ['required', 'string', 'max:2000'],
            'parent_id' => ['nullable', 'integer', 'exists:comments,id'],
        ]);

        if (! empty($data['parent_id'])) {
            // A reply must belong to a comment on THIS story. 
            abort_unless(Comment::where('id', $data['parent_id'])->where('story_id', $story->id)->exists(), 422, 'Invalid parent comment.');
        }
        $comment = $story->comments()->create([
            'user_id' => $request->user()->id,
            'parent_id' => $data['parent_id'] ?? null,
            'body' => $data['body'],
        ]);
        return (new CommentResource($comment->load('user')))->response()->setStatusCode(201);
    }

    public function destroy(Comment $comment)
    {
        $this->authorize('delete', $comment);
        $comment->delete();
        // replies are removed by the cascade in the migration 
        return response()->noContent();
    }
}
