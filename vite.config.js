import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import { bunny } from 'laravel-vite-plugin/fonts';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
    plugins: [
        laravel({
            input: ['resources/css/app.css', 'resources/js/app.ts'],
            refresh: true,
            fonts: [
                // The intro's display face. It is not preloaded: only the homepage uses it.
                bunny('Anton', {
                    weights: [400],
                    preload: false,
                }),
                // The one typeface for every page: headings, text and buttons.
                bunny('Inter', {
                    weights: [400, 500, 600, 700, 800],
                    styles: ['normal', 'italic'],
                }),
            ],
        }),
        tailwindcss(),
    ],
    server: {
        watch: {
            ignored: ['**/storage/framework/views/**'],
        },
    },
});
