<?php

namespace Tests\Feature\Admin;

use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\Hash;
use PHPUnit\Framework\Attributes\TestWith;
use Tests\TestCase;

class AuthenticationTest extends TestCase
{
    use LazilyRefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->withoutVite();
    }

    #[TestWith(['GET', '/admin'])]
    #[TestWith(['GET', '/admin/profile'])]
    #[TestWith(['PUT', '/admin/profile'])]
    #[TestWith(['GET', '/admin/messages'])]
    #[TestWith(['GET', '/admin/content/projects'])]
    #[TestWith(['POST', '/admin/content/projects'])]
    #[TestWith(['DELETE', '/admin/content/projects/1'])]
    public function test_guest_is_sent_to_sign_in(string $method, string $uri): void
    {
        $this->call($method, $uri)->assertRedirect(route('login'));
    }

    public function test_owner_can_sign_in_and_out(): void
    {
        $user = User::factory()->create();

        $this->post(route('login.store'), ['email' => $user->email, 'password' => 'password'])->assertRedirect(route('admin.dashboard'));
        $this->assertAuthenticatedAs($user);

        $this->post(route('logout'))->assertRedirect(route('home'));
        $this->assertGuest();
    }

    public function test_wrong_password_is_rejected_then_throttled(): void
    {
        $user = User::factory()->create();

        for ($attempt = 1; $attempt <= 5; $attempt++) {
            $this->post(route('login.store'), ['email' => $user->email, 'password' => 'wrong'])->assertSessionHasErrors('email');
        }

        $this->post(route('login.store'), ['email' => $user->email, 'password' => 'password'])->assertTooManyRequests();
        $this->assertGuest();
    }

    public function test_command_creates_an_admin_with_a_hashed_password(): void
    {
        $this->artisan('portfolio:admin', ['email' => 'owner@example.com'])
            ->expectsQuestion('Password (at least 10 characters)', 'a-long-password')
            ->assertSuccessful();

        $this->assertTrue(Hash::check('a-long-password', User::query()->where('email', 'owner@example.com')->value('password')));
    }

    public function test_command_reads_the_password_from_the_environment_when_nothing_can_be_typed(): void
    {
        putenv('PORTFOLIO_ADMIN_PASSWORD=a-long-password');

        try {
            $this->artisan('portfolio:admin', ['email' => 'owner@example.com', '--no-interaction' => true])->assertSuccessful();
        } finally {
            putenv('PORTFOLIO_ADMIN_PASSWORD');
        }

        $this->assertTrue(Hash::check('a-long-password', User::query()->where('email', 'owner@example.com')->value('password')));
    }

    public function test_command_refuses_a_short_password_when_nothing_can_be_typed(): void
    {
        $this->artisan('portfolio:admin', ['email' => 'owner@example.com', '--no-interaction' => true])->assertFailed();

        $this->assertDatabaseMissing('users', ['email' => 'owner@example.com']);
    }
}
