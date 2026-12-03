<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Tag;
use Illuminate\Http\Request;

class TagController extends Controller
{
    public function index()
    {
        return Tag::withCount('stories')
            ->orderByDesc('stories_count')
            ->limit(20)
            ->get(['id', 'name', 'slug']);
    }
}
