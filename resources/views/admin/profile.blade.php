<x-layouts.admin title="Profile">
    <form action="{{ route('admin.profile.update') }}" method="POST" enctype="multipart/form-data" class="panel flex max-w-2xl flex-col gap-5 p-6">
        @csrf @method('PUT')
        <x-admin-field name="name" label="Full name" :value="$profile->name" required />
        <x-admin-field name="title" label="Professional title" :value="$profile->title" required />
        <x-admin-field name="affiliation" label="Affiliation" :value="$profile->affiliation" />
        <x-admin-field name="tagline" label="Tagline" :value="$profile->tagline" required />
        <x-admin-field name="intro" label="Home page introduction" type="textarea" :value="$profile->intro" required />
        <x-admin-field name="about" label="About me" type="textarea" :value="$profile->about" required />
        <x-admin-field name="story" label="My story" type="textarea" :value="$profile->story" help="Shown on the About page. Leave a blank line between paragraphs." />
        <x-admin-field name="story_url" label="My story website" type="url" :value="$profile->story_url" help="Adds a Read My Story button to the About section." />
        <x-admin-field name="objective" label="Career objective" type="textarea" :value="$profile->objective" />
        <x-admin-field name="resume" label="Resume main column" type="textarea" rows="16" :value="$profile->resume" help="Shown on the Resume page. Start sections with ##, entries with ### and bullets with -. Put a date after a bar, as in: ### Job title | Summer 2026. Leave empty to build the page from your experience and projects." />
        <x-admin-field name="resume_sidebar" label="Resume dark column" type="textarea" rows="16" :value="$profile->resume_sidebar" help="Contact, education, skills and languages. Links look like [text](https://example.com) and get an icon. Leave empty to fill it from your profile and skills." />
        <x-admin-field name="resume_photo" label="Resume photo" type="image" :value="$profile->resume_photo" help="Square, shown in a circle, up to 4 MB." />
        <x-admin-field name="highlights" label="Highlights" type="list" :value="$profile->highlights" help="One per line." />
        <x-admin-field name="more_skills" label="Other skills" :value="$profile->more_skills" />
        <x-admin-field name="email" label="Contact email" type="email" :value="$profile->email" help="Shown publicly. Contact form notifications are sent here." required />
        <x-admin-field name="phones" label="Phone numbers" type="list" :value="$profile->phones" help="One per line. Shown publicly." />
        <x-admin-field name="location" label="Location" :value="$profile->location" />
        <x-admin-field name="hero_image" label="Home portrait" type="image" :value="$profile->hero_image" help="Square works best, at least 1000 × 1000 pixels, up to 4 MB." />
        <x-admin-field name="about_image" label="About photo" type="image" :value="$profile->about_image" help="Portrait shape, at least 900 pixels tall, up to 4 MB." />
        <x-admin-field name="cv_path" label="CV" type="file" accept="application/pdf" :help="$profile->cv_path ? 'A CV is uploaded. Choose a file to replace it.' : 'PDF up to 5 MB. Until you add one, Download CV opens the Resume page.'" />
        <button type="submit" class="button button-solid self-start">Save profile</button>
    </form>
</x-layouts.admin>
