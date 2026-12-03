<?php

namespace Tests\Feature;

use App\Models\Story;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class PaywallTest extends TestCase
{
    use RefreshDatabase;

    private function memberStory(): Story
    {
        return Story::forceCreate([
            'user_id' => User::factory()->create()->id,
            'title' => 'Secret',
            'slug' => 'secret',
            'content' => '<p>' . str_repeat('word ', 300) . '</p>',
            'status' => 'published',
            'access' => 'member',
            'published_at' => now()->subMinute(),
            'read_time' => 2,
        ]);
    }

    public function test_guest_gets_only_a_teaser(): void
    {
        $this->memberStory();
        $this->getJson('/api/stories/secret')->assertOk()->assertJsonPath('data.is_locked', true);
    }

    public function test_premium_member_gets_full_content(): void
    {
        $this->memberStory();
        $user = User::factory()->create();
        $user->forceFill([
            'is_premium' => true,
            'premium_expires_at' => now()->addDay()
        ])->save();
        Sanctum::actingAs($user);
        $this->getJson('/api/stories/secret')->assertOk()->assertJsonPath('data.is_locked', false);
    }

    public function test_expired_premium_is_locked_again(): void
    {
        $this->memberStory();
        $user = User::factory()->create();
        $user->forceFill([
            'is_premium' => true,
            'premium_expires_at' => now()->subDay()
        ])->save();
        Sanctum::actingAs($user);
        $this->getJson('/api/stories/secret')->assertJsonPath('data.is_locked', true);
    }
}
