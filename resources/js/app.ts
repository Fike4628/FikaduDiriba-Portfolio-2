import { initArchitecture } from './architecture';
import { initCanvases } from './canvases';
import { initContactForm } from './contact';
import { initDroneShow } from './drone-show';
import { initNavigation, initOffscreenPause, initTheme } from './interface';
import { prefersReducedMotion } from './motion';
import { initPageEnd } from './page-end';
import { initRoadHero } from './road-hero';
import { initServiceRoad } from './service-road';
import { initSkillWeb } from './skill-web';
import { initTerminal } from './terminal';

initTheme();
initNavigation();
initOffscreenPause();
initContactForm();
initArchitecture();
initTerminal();
initCanvases();
initRoadHero();
initSkillWeb();
initDroneShow();
initServiceRoad();
initPageEnd();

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
