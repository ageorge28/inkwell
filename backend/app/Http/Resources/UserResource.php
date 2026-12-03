<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $isOwner = $request->user()?->id === $this->id;
        return [
            'id' => $this->id,
            'name' => $this->name,
            'username' => $this->username,
            'bio' => $this->bio,
            'avatar' => $this->avatar,
            'role' => $this->role,
            'is_premium' => $this->hasActivePremium(),
            'email' => $this->when($isOwner, $this->email),
            'premium_expires_at' => $this->when($isOwner, $this->premium_expires_at),
            'followers_count' => $this->whenCounted('followers'),
            'following_count' => $this->whenCounted('following'),
            'stories_count' => $this->whenCounted('stories'),
            'is_following' => $this->whenHas('is_following'),
        ];
    }
}
