<?php

namespace Tests\Feature\Admin;

use App\Enums\ContentType;
use App\Models\ContactMessage;
use App\Models\Profile;
use App\Models\Project;
use App\Models\User;
use Database\Seeders\PortfolioSeeder;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class ContentManagementTest extends TestCase
{
    use LazilyRefreshDatabase;

    private const PROJECT = ['title' => 'Task Board', 'summary' => 'Plan work.', 'technologies' => "Laravel\r\n\r\n MySQL ", 'is_featured' => '1', 'sort_order' => 4];

    protected function setUp(): void
    {
        parent::setUp();

        $this->withoutVite();
        Storage::fake('public');
        $this->actingAs(User::factory()->create());
    }

    /**
     * @return array<string, array{ContentType}>
     */
    public static function contentTypes(): array
    {
        return array_column(array_map(fn (ContentType $type): array => [$type->value, [$type]], ContentType::cases()), 1, 0);
    }

    #[DataProvider('contentTypes')]
    public function test_list_and_forms_render_for_every_content_type(ContentType $type): void
    {
        $this->seed(PortfolioSeeder::class);
        $record = $type->model()::query()->firstOrFail();

        $this->get(route('admin.content.index', $type))->assertOk()->assertSee($record->{$type->titleAttribute()});
        $this->get(route('admin.content.create', $type))->assertOk();
        $this->get(route('admin.content.edit', [$type, $record->id]))->assertOk()->assertSee($record->{$type->titleAttribute()});
    }

    public function test_project_can_be_created_with_an_image(): void
    {
        $this->post(route('admin.content.store', ContentType::Projects), [...self::PROJECT, 'image' => UploadedFile::fake()->image('cover.png')])
            ->assertRedirect(route('admin.content.index', ContentType::Projects));

        $project = Project::query()->sole();
        $this->assertSame('task-board', $project->slug);
        $this->assertSame(['Laravel', 'MySQL'], $project->technologies);
        $this->assertTrue($project->is_featured);
        Storage::disk('public')->assertExists($project->image);
    }

    public function test_projects_with_the_same_title_get_different_slugs(): void
    {
        $this->post(route('admin.content.store', ContentType::Projects), self::PROJECT);
        $this->post(route('admin.content.store', ContentType::Projects), self::PROJECT);

        $this->assertSame(['task-board', 'task-board-2'], Project::query()->orderBy('id')->pluck('slug')->all());
    }

    public function test_updating_without_a_new_image_keeps_the_current_one(): void
    {
        $project = Project::factory()->featured()->create(['image' => 'images/school.jpg']);

        $this->put(route('admin.content.update', [ContentType::Projects, $project->id]), [...self::PROJECT, 'is_featured' => null])->assertRedirect();

        $project->refresh();
        $this->assertSame('Task Board', $project->title);
        $this->assertSame('images/school.jpg', $project->image);
        $this->assertFalse($project->is_featured);
    }

    public function test_deleting_a_project_removes_its_uploaded_image(): void
    {
        Storage::disk('public')->put('uploads/projects/old.png', 'x');
        $project = Project::factory()->create(['image' => 'uploads/projects/old.png']);

        $this->delete(route('admin.content.destroy', [ContentType::Projects, $project->id]))->assertRedirect();

        $this->assertModelMissing($project);
        Storage::disk('public')->assertMissing('uploads/projects/old.png');
    }

    public function test_javascript_urls_are_rejected(): void
    {
        $this->post(route('admin.content.store', ContentType::Projects), [...self::PROJECT, 'demo_url' => 'javascript:alert(1)'])
            ->assertSessionHasErrors('demo_url');

        $this->assertDatabaseEmpty('projects');
    }

    public function test_unknown_content_type_returns_404(): void
    {
        $this->get('/admin/content/users')->assertNotFound();
    }

    public function test_profile_can_be_updated_with_a_cv(): void
    {
        Profile::factory()->create();

        $this->get(route('admin.profile.edit'))->assertOk();
        $this->put(route('admin.profile.update'), [
            'name' => 'Fiqadu Diriba', 'title' => 'Developer', 'tagline' => 'Tagline', 'intro' => 'Intro', 'about' => 'About',
            'email' => 'owner@example.com', 'phones' => "+251 1\n+251 2", 'highlights' => '', 'resume' => '## Profile',
            'cv_path' => UploadedFile::fake()->create('cv.pdf', 10, 'application/pdf'),
        ])->assertRedirect(route('admin.profile.edit'))->assertSessionHasNoErrors();

        $profile = Profile::query()->sole();
        $this->assertSame('Fiqadu Diriba', $profile->name);
        $this->assertSame(['+251 1', '+251 2'], $profile->phones);
        $this->assertSame([], $profile->highlights);
        $this->assertSame('## Profile', $profile->resume);
        Storage::disk('public')->assertExists($profile->cv_path);
    }

    public function test_opening_a_message_marks_it_as_read_and_it_can_be_deleted(): void
    {
        $message = ContactMessage::factory()->create(['message' => '<script>alert(1)</script>']);

        $this->get(route('admin.dashboard'))->assertOk()->assertSee('New');
        $this->get(route('admin.messages.show', $message))->assertOk()->assertDontSee('<script>alert(1)</script>', false);
        $this->assertNotNull($message->refresh()->read_at);
        $this->get(route('admin.messages.index'))->assertOk()->assertSee($message->name);

        $this->delete(route('admin.messages.destroy', $message))->assertRedirect(route('admin.messages.index'));
        $this->assertModelMissing($message);
    }
}
