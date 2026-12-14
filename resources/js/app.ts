import { initArchitecture } from './architecture';
import { initCanvases } from './canvases';
import { initContactForm } from './contact';
import { initGallery, initNavigation, initOffscreenPause, initSkillFilter, initTheme } from './interface';
import { initIntro } from './intro';
import { prefersReducedMotion } from './motion';
import { initTerminal } from './terminal';

initIntro();
initTheme();
initNavigation();
initSkillFilter();
initOffscreenPause();
initGallery();
initContactForm();
initArchitecture();
initTerminal();
initCanvases();

if (document.querySelector('#site') && !prefersReducedMotion()) {
    import('./animations').then(({ initAnimations }) => initAnimations());
}

document.querySelector('[data-print]')?.addEventListener('click', () => window.print());

document.querySelectorAll<HTMLFormElement>('form[data-confirm]').forEach((form) =>
    form.addEventListener('submit', (event) => {
        if (!window.confirm(form.dataset.confirm)) {
            event.preventDefault();
        }
    }),
);
