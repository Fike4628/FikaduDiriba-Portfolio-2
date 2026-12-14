<?php

namespace App\Http\Controllers;

use App\Enums\ExperienceKind;
use App\Models\Experience;
use App\Models\Profile;
use App\Models\Project;
use App\Models\Service;
use App\Models\Skill;
use App\Models\Stat;
use Illuminate\Contracts\View\View;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class PageController extends Controller
{
    public function home(): View
    {
        return view('pages.home', [
            'stats' => Stat::query()->sorted()->get(),
            'skills' => Skill::query()->sorted()->get(),
            'projects' => Project::query()->featured()->sorted()->limit(6)->get(),
            'experiences' => Experience::query()->sorted()->get(),
            'services' => Service::query()->sorted()->get(),
        ]);
    }

    public function about(): View
    {
        return view('pages.about', [
            'stats' => Stat::query()->sorted()->get(),
            'experiences' => Experience::query()->sorted()->get(),
        ]);
    }

    public function resume(): View
    {
        $experiences = Experience::query()->sorted()->get()->groupBy(fn (Experience $experience): string => $experience->kind->value);

        return view('pages.resume', [
            'work' => $experiences->get(ExperienceKind::Work->value, collect()),
            'education' => $experiences->get(ExperienceKind::Education->value, collect()),
            'skills' => Skill::query()->sorted()->get()->groupBy(fn (Skill $skill): string => $skill->category->label()),
            'projects' => Project::query()->sorted()->get(),
        ]);
    }

    /**
     * Serve the uploaded CV, or the printable résumé page until one exists.
     */
    public function cv(): StreamedResponse|RedirectResponse
    {
        $profile = Profile::current();

        if (blank($profile->cv_path) || ! Storage::disk('public')->exists($profile->cv_path)) {
            return redirect()->route('resume');
        }

        return Storage::disk('public')->download($profile->cv_path, str($profile->name)->slug().'-cv.pdf');
    }
}
