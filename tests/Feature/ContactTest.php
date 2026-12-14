<?php

namespace Tests\Feature;

use App\Mail\ContactMessageReceived;
use App\Models\ContactMessage;
use App\Models\Profile;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class ContactTest extends TestCase
{
    use LazilyRefreshDatabase;

    private const VALID = ['name' => 'Sara', 'email' => 'sara@example.com', 'message' => 'I would like to work with you.'];

    protected function setUp(): void
    {
        parent::setUp();

        $this->withoutVite();
        $this->withoutDefer();
        Mail::fake();
    }

    public function test_message_is_stored_and_the_owner_is_notified(): void
    {
        Profile::factory()->create(['email' => 'owner@example.com']);

        $this->postJson(route('contact.store'), self::VALID)->assertCreated();

        $this->assertDatabaseHas('contact_messages', self::VALID);
        Mail::assertSent(
            ContactMessageReceived::class,
            fn (ContactMessageReceived $mail): bool => $mail->hasTo('owner@example.com') && $mail->hasReplyTo('sara@example.com'),
        );
    }

    public function test_form_works_without_javascript(): void
    {
        $this->post(route('contact.store'), self::VALID)
            ->assertRedirect(route('home').'#contact')
            ->assertSessionHas('contact_status');

        $this->get(route('home'))->assertSeeText('Thanks for reaching out!');
    }

    public function test_empty_message_returns_422(): void
    {
        $this->postJson(route('contact.store'))->assertUnprocessable()->assertJsonValidationErrors([
            'name' => 'Please enter your name.',
            'email' => 'Please enter your email address.',
            'message' => 'Please write a message.',
        ]);

        $this->assertDatabaseEmpty('contact_messages');
    }

    public function test_message_that_fills_the_hidden_field_is_discarded(): void
    {
        $this->postJson(route('contact.store'), [...self::VALID, 'website' => 'https://spam.example'])->assertCreated();

        $this->assertDatabaseEmpty('contact_messages');
        Mail::assertNothingSent();
    }

    public function test_sixth_message_in_a_minute_returns_429(): void
    {
        for ($attempt = 1; $attempt <= 5; $attempt++) {
            $this->postJson(route('contact.store'), self::VALID)->assertCreated();
        }

        $this->postJson(route('contact.store'), self::VALID)->assertTooManyRequests();
    }

    public function test_notification_contains_the_message_as_plain_text(): void
    {
        $mail = new ContactMessageReceived(
            ContactMessage::factory()->create(['name' => "Sara O'Neil", 'message' => 'Tea & code?']),
        );

        $mail->assertSeeInText("Sara O'Neil");
        $mail->assertSeeInText('Tea & code?');
    }
}
