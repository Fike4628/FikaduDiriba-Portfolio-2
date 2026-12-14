<?php

namespace App\Http\Controllers\Admin;

use App\Enums\ContentType;
use App\Http\Controllers\Controller;
use App\Models\ContactMessage;
use App\Models\SocialLink;
use Illuminate\Contracts\View\View;

class DashboardController extends Controller
{
    public function __invoke(): View
    {
        return view('admin.dashboard', [
            'counts' => collect(ContentType::cases())->mapWithKeys(
                fn (ContentType $type): array => [$type->value => $type->model()::query()->count()],
            ),
            'recentMessages' => ContactMessage::query()->latest('id')->limit(5)->get(),
            'socialLinksWithoutUrl' => SocialLink::query()->whereNull('url')->count(),
        ]);
    }
}
