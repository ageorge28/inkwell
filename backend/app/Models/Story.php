<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class Story extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = ['title', 'subtitle', 'cover_image', 'content', 'excerpt', 'status', 'access', 'published_at', 'read_time',];
    protected function casts(): array
    {
        return ['published_at' => 'datetime'];
    }

    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function tags(): BelongsToMany
    {
        return $this->belongsToMany(Tag::class, 'story_tag');
    }

    public function claps(): HasMany
    {
        return $this->hasMany(Clap::class);
    }

    public function comments(): HasMany
    {
        return $this->hasMany(Comment::class);
    }

    public function bookmarkedBy(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'bookmarks');
    }

    /** Only stories that are published AND whose publish time has arrived. */
    public function scopePublished(Builder $query): Builder
    {
        return $query->where('status', 'published')->where('published_at', '<=', now());
    }

    public function isPublished(): bool
    {
        return $this->status === 'published' && $this->published_at?->isPast() === true;
    }

    /** A plain-text preview for readers who may not see the full story. */
    public function teaser(int $words = 120): string
    {
        $text = str_replace(['</p>', '<br>', '<br/>', '</h2>', '</li>'], ' ', (string) $this->content);
        $text = trim(preg_replace('/\s+/', ' ', strip_tags($text)));
        return '<p>' . e(Str::words($text, $words, '…')) . '</p>';
    }
}
