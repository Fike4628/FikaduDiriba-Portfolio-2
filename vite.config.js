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
                bunny('Roboto', {
                    weights: [400, 500, 700],
                }),
                // The intro's display face. It is not preloaded: only the homepage uses it.
                bunny('Anton', {
                    weights: [400],
                    preload: false,
                }),
                // Only the resume sheet, the intro and the hero use Inter, so other pages never download it.
                bunny('Inter', {
                    weights: [400, 500, 600, 700, 800],
                    styles: ['normal', 'italic'],
                    preload: false,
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
