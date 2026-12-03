<?php

namespace App\Services;

use App\Models\Story;
use App\Models\Tag;
use App\Models\User;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Mews\Purifier\Facades\Purifier;

class StoryService
{

    public function __construct(private ReadTimeCalculator $readTime) {}

    public function create(User $author, array $data): Story
    {
        return DB::transaction(function () use ($author, $data) {
            $story = new Story($this->attributes($data));
            $story->user_id = $author->id;
            $story->slug = $this->uniqueSlug($data['title']);
            // set once, never changes 
            $this->applyPublishing($story, $data);
            $story->save();
            $story->tags()->sync($this->tagIds($data['tags'] ?? []));
            return $story->load(['author', 'tags']);
        });
    }

    public function update(Story $story, array $data): Story
    {
        return DB::transaction(function () use ($story, $data) {
            $story->fill($this->attributes($data));
            $this->applyPublishing($story, $data);
            $story->save();
            $story->tags()->sync($this->tagIds($data['tags'] ?? []));
            return $story->load(['author', 'tags']);
        });
    }

    private function attributes(array $data): array
    {
        $content = Purifier::clean($data['content'] ?? '');
        $plain = trim(preg_replace('/\s+/', ' ', preg_replace('/<[^>]+>/', ' ', $content)));
        return [
            'title' => $data['title'],
            'subtitle' => $data['subtitle'] ?? null,
            'cover_image' => $data['cover_image'] ?? null,
            'access' => $data['access'],
            'content' => $content,
            'excerpt' => Str::limit($plain, 200),
            'read_time' => $this->readTime->minutes($content),
            // automatic on every save 
        ];
    }

    private function applyPublishing(Story $story, array $data): void
    {
        $story->status = $data['status'];
        $story->published_at = match ($data['status']) {
            'published' => ($story->published_at && $story->published_at->isPast()) ? $story->published_at : now(),
            'scheduled' => Carbon::parse($data['publish_at']),
            default => null, // draft 
        };
    }

    /** 'My First Story' becomes 'my-first-story', then 'my-first-story-2' if taken. */
    private function uniqueSlug(string $title): string
    {
        $base = Str::slug($title) ?: 'story';
        $slug = $base;
        $i = 2;
        while (Story::withTrashed()->where('slug', $slug)->exists()) {
            $slug = $base . '-' . $i++;
        }
        return $slug;
    }

    private function tagIds(array $names): array
    {
        return collect($names)->map(fn($name) => trim($name))->filter()->unique(fn($name) => Str::slug($name))->map(fn($name) => Tag::firstOrCreate(['slug' => Str::slug($name)], ['name' => $name])->id)->all();
    }
}
