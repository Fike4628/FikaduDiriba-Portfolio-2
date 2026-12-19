<?php

namespace Tests\Feature;

use App\Models\Experience;
use App\Models\Profile;
use App\Models\Project;
use App\Models\SocialLink;
use Database\Seeders\PortfolioSeeder;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Once;
use PHPUnit\Framework\Attributes\TestWith;
use Tests\TestCase;

class PublicPagesTest extends TestCase
{
    use LazilyRefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->withoutVite();
    }

    public function test_home_page_shows_every_section_of_the_seeded_portfolio(): void
    {
        $this->seed(PortfolioSeeder::class);

        $this->get(route('home'))->assertOk()->assertSeeInOrder([
            'id="fi-intro"', 'FRONTEND', 'BACKEND', 'Skip intro', 'id="home"', 'Turning Ideas Into<br>Real Solutions.', '15+', 'Follow a car', 'Authentication', 'id="about"', 'id="skills"', 'Laravel (PHP)',
            'id="projects"', 'Rental House System', 'id="architecture"', 'no live server connection', 'REST API + authorization', 'id="experience"', 'Haramaya University',
            'id="services"', 'Five services, one road.', 'Full-Stack Web Development', 'Consulting &amp; Technical Support', 'id="resume"', 'id="contact"', 'Have a project in mind?', 'https://github.com/Fike4628/', 'mailto:fiqadudiriba48@gmail.com', 'All rights reserved.',
        ], false);
    }

    #[TestWith(['home'])]
    #[TestWith(['about'])]
    #[TestWith(['resume'])]
    #[TestWith(['projects.index'])]
    #[TestWith(['login'])]
    public function test_page_renders_before_the_database_is_seeded(string $route): void
    {
        $this->get(route($route))->assertOk()->assertSee('Fiqadu Diriba');
    }

    public function test_home_page_lists_only_featured_projects(): void
    {
        Project::factory()->featured()->create(['title' => 'Featured Work']);
        Project::factory()->create(['title' => 'Archived Work']);

        $this->get(route('home'))->assertSee('Featured Work')->assertDontSee('Archived Work');
        $this->get(route('projects.index'))->assertSee('Featured Work')->assertSee('Archived Work');
    }

    public function test_home_page_labels_only_upcoming_projects(): void
    {
        Project::factory()->featured()->create();
        $this->get(route('home'))->assertDontSee('Coming soon');

        Project::factory()->featured()->create(['is_upcoming' => true]);
        $this->get(route('home'))->assertSee('Coming soon');
    }

    public function test_project_page_shows_only_the_links_that_exist(): void
    {
        $project = Project::factory()->create(['demo_url' => 'https://demo.example.com']);

        $this->get(route('projects.show', $project))->assertOk()->assertSee('https://demo.example.com')->assertDontSee('GitHub');
    }

    public function test_journey_invites_a_project_after_the_last_milestone(): void
    {
        Experience::factory()->count(3)->create();

        $this->get(route('home'))->assertSee('data-journey', false)->assertSee('Your project?');
    }

    public function test_journey_with_four_milestones_fills_the_curve(): void
    {
        Experience::factory()->count(4)->create();

        $this->get(route('home'))->assertSee('data-journey', false)->assertDontSee('Your project?');
    }

    public function test_journey_longer_than_the_curve_falls_back_to_a_list(): void
    {
        Experience::factory()->count(5)->create();

        $this->get(route('home'))->assertSee('data-timeline', false)->assertDontSee('data-journey', false);
    }

    public function test_unknown_project_returns_404(): void
    {
        $this->get('/projects/missing')->assertNotFound();
    }

    public function test_social_links_without_a_url_are_hidden_from_visitors(): void
    {
        SocialLink::factory()->create(['platform' => 'GitHub']);
        SocialLink::factory()->create(['platform' => 'Bluesky', 'icon' => 'bluesky', 'url' => null]);

        $this->get(route('home'))->assertSee('aria-label="GitHub"', false)->assertDontSee('Bluesky');
    }

    public function test_about_section_links_to_the_story_website_only_when_set(): void
    {
        $profile = Profile::factory()->create();
        $this->get(route('home'))->assertDontSee('Read My Story');

        $profile->update(['story_url' => 'https://story.example.com']);
        Once::flush();
        $this->get(route('home'))->assertSee('href="https://story.example.com"', false);
    }

    public function test_resume_page_shows_the_resume_text_safely(): void
    {
        Project::factory()->create(['title' => 'Other Work']);
        Profile::factory()->create(['resume' => "## Experience\n\n### Intern | Summer 2026\n\n- Built features <script>alert(1)</script>"]);

        $this->get(route('resume'))->assertOk()
            ->assertSee('<h3>Intern <span class="cv-aside">Summer 2026</span></h3>', false)
            ->assertDontSee('<script>alert(1)</script>', false)
            ->assertDontSee('Other Work');
    }

    public function test_resume_sidebar_gives_contact_details_icons_and_links(): void
    {
        Profile::factory()->create(['resume_sidebar' => "- [me@example.com](mailto:me@example.com)\n- [bad](javascript:alert(1))\n- English | Fluent"]);

        $this->get(route('resume'))->assertOk()
            ->assertSee('href="mailto:me@example.com"', false)
            ->assertSee('lucide-mail', false)
            ->assertSee('<li class="cv-pair">English <span class="cv-aside">Fluent</span></li>', false)
            ->assertDontSee('javascript:alert', false);
    }

    public function test_resume_page_is_built_from_the_portfolio_without_resume_text(): void
    {
        Project::factory()->create(['title' => 'Other Work']);
        Profile::factory()->create(['resume' => null]);

        $this->get(route('resume'))->assertOk()->assertSee('Other Work');
    }

    public function test_cv_link_opens_the_resume_page_until_a_cv_is_uploaded(): void
    {
        $this->get(route('cv'))->assertRedirect(route('resume'));
    }

    public function test_cv_link_downloads_the_uploaded_cv(): void
    {
        Storage::fake('public')->put('uploads/profile/cv.pdf', 'pdf');
        Profile::factory()->create(['name' => 'Fiqadu Diriba', 'cv_path' => 'uploads/profile/cv.pdf']);

        $this->get(route('cv'))->assertDownload('fiqadu-diriba-cv.pdf');
    }

    public function test_reseeding_keeps_edited_content(): void
    {
        $this->seed(PortfolioSeeder::class);
        Project::query()->firstOrFail()->update(['title' => 'Renamed']);

        $this->seed(PortfolioSeeder::class);

        $this->assertDatabaseCount('projects', 6);
        $this->assertDatabaseHas('projects', ['title' => 'Renamed']);
    }
}
