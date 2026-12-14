<x-layouts.site title="Resume">
    <div class="wrap max-w-5xl! py-12 lg:py-16 print:p-0">
        <div class="no-print mb-8 flex flex-wrap justify-center gap-4">
            @if ($profile->cv_path)
                <a href="{{ route('cv') }}" class="button button-solid">Download CV <x-icon name="download" /></a>
            @endif
            <button type="button" data-print class="button needs-js {{ $profile->cv_path ? 'button-outline' : 'button-solid' }}">Print or save as PDF <x-icon name="printer" /></button>
        </div>

        <div class="cv-sheet">
            <article class="cv">
                <header>
                    <h1>{{ $profile->name }}</h1>
                    <p>{{ $profile->title }}</p>
                </header>

                <aside aria-label="Contact, education and skills">
                    @if ($profile->resumePhotoUrl())
                        <img src="{{ $profile->resumePhotoUrl() }}" alt="{{ $profile->name }}" width="368" height="368">
                    @endif

                    @if ($profile->resume_sidebar)
                        {!! App\Support\ResumeText::sidebar($profile->resume_sidebar) !!}
                    @else
                        <h2>Contact</h2>
                        <ul>
                            @foreach (array_filter([$profile->email, ...$profile->phones, $profile->location]) as $detail)
                                <li>{{ $detail }}</li>
                            @endforeach
                        </ul>

                        @if ($education->isNotEmpty())
                            <h2>Education</h2>
                            @foreach ($education as $entry)
                                <h3>{{ $entry->title }}</h3>
                                <p>{{ $entry->organization }}<br>{{ $entry->period }}</p>
                            @endforeach
                        @endif

                        @if ($skills->isNotEmpty())
                            <h2>Skills</h2>
                            @foreach ($skills as $category => $items)
                                <h4>{{ $category }}</h4>
                                <p>{{ $items->pluck('name')->join(', ') }}</p>
                            @endforeach
                        @endif
                    @endif
                </aside>

                <div class="cv-main">
                    @if ($profile->resume)
                        {!! App\Support\ResumeText::main($profile->resume) !!}
                    @else
                        @if ($profile->objective)
                            <h2>Objective</h2>
                            <p>{{ $profile->objective }}</p>
                        @endif

                        @if ($work->isNotEmpty())
                            <h2>Experience</h2>
                            @foreach ($work as $entry)
                                <h3>{{ $entry->title }} <span class="cv-aside">{{ $entry->period }}</span></h3>
                                @if ($entry->organization)
                                    <p><strong>{{ $entry->organization }}</strong></p>
                                @endif
                                <p>{{ $entry->description }}</p>
                            @endforeach
                        @endif

                        @if ($projects->isNotEmpty())
                            <h2>Projects</h2>
                            @foreach ($projects as $project)
                                <h3><a href="{{ route('projects.show', $project) }}">{{ $project->title }}</a></h3>
                                <p>{{ $project->summary }}</p>
                            @endforeach
                        @endif
                    @endif
                </div>
            </article>
        </div>
    </div>
</x-layouts.site>
