<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;

use function Laravel\Prompts\password;
use function Laravel\Prompts\text;

class CreateAdminCommand extends Command
{
    /**
     * @var string
     */
    protected $signature = 'portfolio:admin {email? : The email address used to sign in}';

    /**
     * @var string
     */
    protected $description = 'Create the portfolio admin account, or reset its password. Where nothing can be typed, as on many hosts, the password is read from PORTFOLIO_ADMIN_PASSWORD.';

    public function handle(): int
    {
        $email = $this->argument('email') ?? text('Email address', required: true, validate: ['email' => 'email']);
        $password = $this->input->isInteractive()
            ? password('Password (at least 10 characters)', required: true, validate: ['password' => 'min:10'])
            : (string) getenv('PORTFOLIO_ADMIN_PASSWORD');

        if (mb_strlen($password) < 10) {
            $this->components->error('Set PORTFOLIO_ADMIN_PASSWORD to a password of at least 10 characters, then run this again.');

            return self::FAILURE;
        }

        User::query()->updateOrCreate(
            ['email' => $email],
            ['name' => 'Portfolio Admin', 'password' => $password],
        );

        $this->components->info('Admin account ready. Sign in at '.route('login'));

        return self::SUCCESS;
    }
}
