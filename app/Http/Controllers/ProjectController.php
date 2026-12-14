<?php

namespace App\Http\Controllers;

use App\Models\Project;
use Illuminate\Contracts\View\View;

class ProjectController extends Controller
{
    public function index(): View
    {
        return view('projects.index', [
            'projects' => Project::query()->sorted()->paginate(12),
        ]);
    }

    public function show(Project $project): View
    {
        return view('projects.show', [
            'project' => $project,
            'otherProjects' => Project::query()->whereKeyNot($project->getKey())->sorted()->limit(3)->get(),
        ]);
    }
}
