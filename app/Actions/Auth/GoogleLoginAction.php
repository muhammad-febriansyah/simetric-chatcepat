<?php

namespace App\Actions\Auth;

use App\Models\User;
use Illuminate\Support\Facades\DB;
use Laravel\Socialite\Contracts\User as SocialiteUser;

class GoogleLoginAction
{
    public function execute(SocialiteUser $googleUser): User
    {
        return DB::transaction(function () use ($googleUser): User {
            $user = User::query()
                ->where('google_id', $googleUser->getId())
                ->orWhere('email', $googleUser->getEmail())
                ->first();

            if ($user === null) {
                $user = User::query()->create([
                    'name' => $googleUser->getName() ?? $googleUser->getEmail(),
                    'email' => $googleUser->getEmail(),
                    'google_id' => $googleUser->getId(),
                    'avatar_path' => $googleUser->getAvatar(),
                    'email_verified_at' => now(),
                    'password' => bcrypt(str()->random(40)),
                ]);
            } elseif (blank($user->google_id)) {
                $user->forceFill([
                    'google_id' => $googleUser->getId(),
                    'avatar_path' => $user->avatar_path ?? $googleUser->getAvatar(),
                    'email_verified_at' => $user->email_verified_at ?? now(),
                ])->save();
            }

            $user->forceFill(['last_login_at' => now()])->save();

            return $user;
        });
    }
}
