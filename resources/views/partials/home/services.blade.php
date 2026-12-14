<section id="services" data-nav-section class="section">
    <div class="wrap flex flex-col gap-10">
        <x-section-heading title="My Services" subtitle="What I Offer" />
        <ul class="grid gap-5 sm:grid-cols-2 lg:grid-cols-6" data-reveal-children>
            @foreach ($services as $service)
                <li @class(['lg:col-span-2' => $loop->index < 3 || $loop->count > 5, 'lg:col-span-3' => $loop->index >= 3 && $loop->count === 5])>
                    <div class="panel panel-hover spotlight group flex h-full flex-col gap-4 p-6" data-tilt="4">
                    <span class="grid size-12 shrink-0 place-items-center rounded-xl bg-accent/12 text-accent transition duration-300 group-hover:-translate-y-1 group-hover:bg-accent group-hover:text-on-accent"><x-icon :name="$service->icon" class="size-6!" /></span>
                    <div>
                        <h3 class="text-lg font-bold">{{ $service->title }}</h3>
                        @if ($service->description)
                            <p class="prose-text">{{ $service->description }}</p>
                        @endif
                    </div>
                    </div>
                </li>
            @endforeach
        </ul>
    </div>
</section>
