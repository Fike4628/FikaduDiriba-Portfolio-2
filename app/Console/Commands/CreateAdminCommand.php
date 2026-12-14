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
    protected $description = 'Create the portfolio admin account, or reset its password';

    public function handle(): int
    {
        $email = $this->argument('email') ?? text('Email address', required: true, validate: ['email' => 'email']);
        $password = password('Password (at least 10 characters)', required: true, validate: ['password' => 'min:10']);

        User::query()->updateOrCreate(
            ['email' => $email],
            ['name' => 'Portfolio Admin', 'password' => $password],
        );

        $this->components->info('Admin account ready. Sign in at '.route('login'));

        return self::SUCCESS;
    }
}
