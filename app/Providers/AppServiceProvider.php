<?php

namespace App\Providers;

use App\Models\ContactMessage;
use App\Models\Profile;
use App\Models\SocialLink;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Contracts\View\View as ViewContract;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\View;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Model::shouldBeStrict(! $this->app->isProduction());

        $this->configureRateLimiting();
        $this->shareViewData();
    }

    private function configureRateLimiting(): void
    {
        RateLimiter::for('contact', fn (Request $request): Limit => Limit::perMinute(5)->by($request->ip()));

        RateLimiter::for('login', fn (Request $request): Limit => Limit::perMinute(5)->by(
            Str::lower($request->string('email')->toString()).'|'.$request->ip(),
        ));
    }

    private function shareViewData(): void
    {
        View::composer(
            ['components.layouts.*', 'components.site-footer', 'pages.*', 'projects.*', 'auth.*', 'admin.profile'],
            fn (ViewContract $view) => $view->with('profile', Profile::current()),
        );

        View::composer(['components.social-links', 'components.site-footer'], fn (ViewContract $view) => $view->with(
            'socialLinks',
            once(fn () => SocialLink::query()->sorted()->get()),
        ));

        View::composer('components.layouts.admin', fn (ViewContract $view) => $view->with(
            'unreadMessages',
            ContactMessage::query()->whereNull('read_at')->count(),
        ));
    }
}
