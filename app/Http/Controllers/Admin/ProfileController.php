<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ProfileRequest;
use App\Models\Profile;
use App\Support\Media;
use Illuminate\Contracts\View\View;
use Illuminate\Http\RedirectResponse;

class ProfileController extends Controller
{
    private const FILE_FIELDS = ['hero_image', 'about_image', 'resume_photo', 'cv_path'];

    public function edit(): View
    {
        return view('admin.profile');
    }

    public function update(ProfileRequest $request): RedirectResponse
    {
        $profile = Profile::current();
        $attributes = $request->safe()->except(self::FILE_FIELDS);
        $replaced = [];

        foreach (self::FILE_FIELDS as $field) {
            if ($request->hasFile($field)) {
                $replaced[] = $profile->{$field};
                $attributes[$field] = Media::store($request->file($field), 'profile');
            }
        }

        $profile->fill($attributes)->save();

        foreach ($replaced as $path) {
            Media::delete($path);
        }

        return redirect()->route('admin.profile.edit')->with('status', 'Profile updated.');
    }
}
