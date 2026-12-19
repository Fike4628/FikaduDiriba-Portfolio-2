<?php

namespace Tests\Feature;

use App\Mail\ContactMessageReceived;
use App\Models\ContactMessage;
use App\Models\Profile;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Mail;
use Symfony\Component\Mailer\Exception\TransportException;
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

        $this->postJson(route('contact.store'), $this->valid())->assertCreated();

        $this->assertDatabaseHas('contact_messages', self::VALID);
        Mail::assertSent(
            ContactMessageReceived::class,
            fn (ContactMessageReceived $mail): bool => $mail->hasTo('owner@example.com') && $mail->hasReplyTo('sara@example.com'),
        );
    }

    public function test_form_works_without_javascript(): void
    {
        $this->post(route('contact.store'), $this->valid())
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
        $this->postJson(route('contact.store'), [...$this->valid(), 'website' => 'https://spam.example'])->assertCreated();

        $this->assertDatabaseEmpty('contact_messages');
        Mail::assertNothingSent();
    }

    public function test_sixth_message_in_a_minute_returns_429(): void
    {
        for ($attempt = 1; $attempt <= 5; $attempt++) {
            $this->postJson(route('contact.store'), $this->valid())->assertCreated();
        }

        $this->postJson(route('contact.store'), $this->valid())->assertTooManyRequests();
    }

    public function test_notification_contains_the_message_as_plain_text(): void
    {
        $mail = new ContactMessageReceived(
            ContactMessage::factory()->create(['name' => "Sara O'Neil", 'message' => 'Tea & code?']),
        );

        $mail->assertSeeInText("Sara O'Neil");
        $mail->assertSeeInText('Tea & code?');
    }

    public function test_message_sent_faster_than_a_person_can_type_is_discarded(): void
    {
        $this->postJson(route('contact.store'), [...self::VALID, 'started' => Crypt::encryptString((string) now()->timestamp)])->assertCreated();

        $this->assertDatabaseEmpty('contact_messages');
        Mail::assertNothingSent();
    }

    public function test_message_without_a_genuine_start_time_is_discarded(): void
    {
        $this->postJson(route('contact.store'), self::VALID)->assertCreated();
        $this->postJson(route('contact.store'), [...self::VALID, 'started' => '1'])->assertCreated();

        $this->assertDatabaseEmpty('contact_messages');
        Mail::assertNothingSent();
    }

    public function test_message_the_mail_server_refuses_is_not_stored_and_the_visitor_is_told(): void
    {
        Profile::factory()->create(['email' => 'owner@example.com']);
        Mail::shouldReceive('to->send')->andThrow(new TransportException('Connection refused'));

        $this->postJson(route('contact.store'), $this->valid())
            ->assertServiceUnavailable()
            ->assertJson(['message' => 'Your message could not be sent right now. Please try again in a few minutes, or email me at owner@example.com.']);

        $this->assertDatabaseEmpty('contact_messages');
    }

    public function test_without_javascript_a_refused_message_keeps_what_the_visitor_wrote(): void
    {
        Profile::factory()->create(['email' => 'owner@example.com']);
        Mail::shouldReceive('to->send')->andThrow(new TransportException('Connection refused'));

        $this->post(route('contact.store'), $this->valid())
            ->assertRedirect(route('home').'#contact')
            ->assertSessionHasErrors('message')
            ->assertSessionHasInput('message', self::VALID['message']);

        $this->assertDatabaseEmpty('contact_messages');
    }

    /**
     * A valid form as a person sends it: the encrypted time it was shown, ten seconds ago.
     *
     * @return array<string, string>
     */
    private function valid(): array
    {
        return [...self::VALID, 'started' => Crypt::encryptString((string) now()->subSeconds(10)->timestamp)];
    }
}
