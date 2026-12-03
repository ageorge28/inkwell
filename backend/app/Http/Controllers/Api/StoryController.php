<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\SaveStoryRequest;
use App\Http\Resources\StoryResource;
use App\Models\Story;
use App\Services\StoryService;
use Illuminate\Http\Request;

class StoryController extends Controller
{

    public function __construct(private StoryService $stories) {}
    // GET /stories : public homepage list. Never includes full content. 
    public function index(Request $request)
    {
        $stories = Story::published()
            ->with(['author', 'tags'])
            ->withCount('comments')
            ->when($request->query('tag'), fn($q, $tag) => $q->whereHas('tags', fn($t) => $t->where('slug', $tag)))
            ->when($request->query('q'), fn($q, $term) => $q->where('title', 'like', '%' . $term . '%'))
            ->latest('published_at')
            ->paginate(10);
        return StoryResource::collection($stories);
    }

    // GET /stories/{slug} : gated by the story.access middleware (Part 5) 
    public function show(Story $story)
    {
        return new StoryResource($story->load(['author', 'tags'])->loadCount('comments'));
    }

    // GET /my/stories?status=draft : the logged-in author’s own stories 
    public function mine(Request $request)
    {
        $stories = $request->user()->stories()
            ->with('tags')
            ->when($request->query('status'), fn($q, $s) => $q->where('status', $s))
            ->latest('updated_at')
            ->paginate(15);
        return StoryResource::collection($stories);
    }

    // GET /my/stories/{id} : load a story into the editor 
    public function edit(Request $request, Story $story)
    {
        $this->authorize('update', $story);
        $request->attributes->set('full_access', true);
        return new StoryResource($story->load(['author', 'tags']));
    }

    public function store(SaveStoryRequest $request)
    {
        $story = $this->stories->create($request->user(), $request->validated());
        return (new StoryResource($story))->response()->setStatusCode(201);
    }

    public function update(SaveStoryRequest $request, Story $story)
    {
        $this->authorize('update', $story);
        return new StoryResource($this->stories->update($story, $request->validated()));
    }

    public function destroy(Story $story)
    {
        $this->authorize('delete', $story);
        $story->delete(); // soft delete: recoverable 
        return response()->noContent();
    }
}
