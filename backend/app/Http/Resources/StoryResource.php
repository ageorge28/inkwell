<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class StoryResource extends JsonResource
{

    public function toArray(Request $request): array
    {
        $detail = $request->routeIs('stories.show', 'my.stories.show');
        $full = (bool) $request->attributes->get('full_access', false);
        $user = $request->user();

        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'title' => $this->title,
            'subtitle' => $this->subtitle,
            'excerpt' => $this->excerpt,
            'cover_image' => $this->cover_image,
            'status' => $this->status,
            'access' => $this->access,
            'published_at' => $this->published_at,
            'read_time' => $this->read_time,
            'read_time_label' => $this->read_time . ' min read',
            'claps_count' => $this->claps_count,
            'comments_count' => $this->whenCounted('comments'),
            'author' => new UserResource($this->whenLoaded('author')),
            'tags' => $this->whenLoaded('tags', fn() => $this->tags->map(fn($t) => ['name' => $t->name, 'slug' => $t->slug])), // Detail-only fields 
            'content' => $this->when($detail, fn() => $full ? $this->content : $this->teaser()),
            'is_locked' => $this->when($detail, ! $full),
            'my_claps' => $this->when($detail && $user, fn() => (int) $this->claps()->where('user_id', $user->id)->value('count')),
            'is_bookmarked' => $this->when($detail && $user, fn() => $this->bookmarkedBy()->where('users.id', $user->id)->exists()),
        ];
    }
}
