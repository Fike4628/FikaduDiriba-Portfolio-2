<x-layouts.site title="Sign in">
    <form action="{{ route('login.store') }}" method="POST" class="panel mx-auto my-16 flex w-[min(26rem,calc(100%-2.5rem))] flex-col gap-5 p-7">
        @csrf
        <h1 class="text-2xl font-bold">Sign in to the admin</h1>
        <div class="flex flex-col gap-1.5">
            <label for="email" class="font-medium">Email</label>
            <input id="email" name="email" type="email" required autocomplete="username" value="{{ old('email') }}" class="field" aria-describedby="email-error" @error('email') aria-invalid="true" @enderror>
            <x-form-error name="email" />
        </div>
        <div class="flex flex-col gap-1.5">
            <label for="password" class="font-medium">Password</label>
            <input id="password" name="password" type="password" required autocomplete="current-password" class="field" aria-describedby="password-error">
            <x-form-error name="password" />
        </div>
        <label class="flex min-h-11 items-center gap-3"><input type="checkbox" name="remember" value="1" class="size-5 accent-accent">Keep me signed in</label>
        <button type="submit" class="button button-solid">Sign in</button>
    </form>
</x-layouts.site>
