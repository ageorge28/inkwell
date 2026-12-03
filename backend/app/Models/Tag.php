<?php

namespace App\Models;

use App\Models\Story;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Tag extends Model
{
    protected $fillable = ['name', 'slug'];
    public function stories(): BelongsToMany
    {
        return $this->belongsToMany(Story::class, 'story_tag');
    }
}
