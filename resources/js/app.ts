import { initArchitecture } from './architecture';
import { initSignature } from './broken-name';
import { initCanvases } from './canvases';
import { initContactForm } from './contact';
import { initNavigation, initOffscreenPause, initSkillFilter, initTheme } from './interface';
import { prefersReducedMotion } from './motion';
import { initRoadHero } from './road-hero';
import { initServiceRoad } from './service-road';
import { initTerminal } from './terminal';

initTheme();
initNavigation();
initSkillFilter();
initOffscreenPause();
initContactForm();
initArchitecture();
initTerminal();
initCanvases();
initRoadHero();
initServiceRoad();
initSignature();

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
