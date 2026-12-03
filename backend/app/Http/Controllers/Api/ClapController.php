<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Clap;
use App\Models\Story;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ClapController extends Controller
{
    public function store(Request $request, Story $story)
    {
        abort_unless($story->isPublished(), 404);
        $data = $request->validate(['count' => ['sometimes', 'integer', 'min:1', 'max:50']]);
        $add = (int) ($data['count'] ?? 1);
        $myClaps = DB::transaction(
            function () use ($request, $story, $add) {
                $clap = Clap::firstOrCreate(['user_id' => $request->user()->id, 'story_id' => $story->id], ['count' => 0]);
                $add = min($add, 50 - $clap->count); // cap per user 
                if ($add > 0) {
                    $clap->increment('count', $add);
                    $story->increment('claps_count', $add); // atomic SQL: count = count + n 
                }
                return $clap->count;
            }
        );
        return ['my_claps' => $myClaps, 'claps_count' => $story->fresh()->claps_count];
    }
}
