<?php

namespace Database\Seeders;

use App\Enums\PlanTier;
use App\Models\Plan;
use Illuminate\Database\Seeder;

class PlanSeeder extends Seeder
{
    public function run(): void
    {
        $plans = [
            [
                'name' => 'Pro',
                'slug' => 'pro',
                'tier' => PlanTier::Pro->value,
                'price_monthly' => 199_000,
                'price_yearly' => 1_910_400,
                'message_quota' => 1_000,
                'channel_limit' => 1,
                'agent_limit' => 2,
                'ai_reply_quota' => 100,
                'features' => [
                    '1 channel',
                    '2 agen',
                    '1.000 pesan/bulan',
                    '100 AI reply/bulan',
                    'Inbox kolaboratif',
                    'Tag & label',
                ],
                'sort_order' => 1,
                'is_popular' => false,
            ],
            [
                'name' => 'Business',
                'slug' => 'business',
                'tier' => PlanTier::Business->value,
                'price_monthly' => 499_000,
                'price_yearly' => 4_790_400,
                'message_quota' => 10_000,
                'channel_limit' => 5,
                'agent_limit' => 10,
                'ai_reply_quota' => 1_000,
                'features' => [
                    '5 channel',
                    '10 agen',
                    '10.000 pesan/bulan',
                    '1.000 AI reply/bulan',
                    'Broadcast campaign',
                    'Otomasi & chatbot flow',
                    'Template library',
                    'Laporan dasar',
                ],
                'sort_order' => 2,
                'is_popular' => true,
            ],
            [
                'name' => 'Enterprise',
                'slug' => 'enterprise',
                'tier' => PlanTier::Enterprise->value,
                'price_monthly' => 1_499_000,
                'price_yearly' => 14_390_400,
                'message_quota' => 50_000,
                'channel_limit' => 999,
                'agent_limit' => 999,
                'ai_reply_quota' => 999_999,
                'features' => [
                    'Channel & agen unlimited',
                    '50.000+ pesan/bulan',
                    'AI reply unlimited',
                    'Custom integrations',
                    'Priority support',
                    'Dedicated success manager',
                    'SLA 99.9%',
                ],
                'sort_order' => 3,
                'is_popular' => false,
            ],
        ];

        foreach ($plans as $plan) {
            Plan::query()->updateOrCreate(
                ['slug' => $plan['slug']],
                array_merge($plan, [
                    'currency' => 'IDR',
                    'trial_days' => 14,
                    'is_active' => true,
                ]),
            );
        }
    }
}
