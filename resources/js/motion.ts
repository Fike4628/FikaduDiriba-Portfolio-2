const query = window.matchMedia('(prefers-reduced-motion: reduce)');

export const prefersReducedMotion = (): boolean => query.matches;

const FRAME_INTERVAL = 1000 / 30;

/**
 * Runs a canvas animation at 30fps, only while it is on screen and the tab is
 * visible. With reduced motion a single still frame is drawn instead.
 */
export function animateCanvas(
    canvas: HTMLCanvasElement,
    draw: (context: CanvasRenderingContext2D, width: number, height: number, seconds: number) => void,
): void {
    const context = canvas.getContext('2d');

    if (!context) {
        return;
    }

    let frame = 0;
    let lastDraw = 0;
    let isOnScreen = false;

    const render = (time: number): void => {
        const { clientWidth: width, clientHeight: height } = canvas;
        context.clearRect(0, 0, width, height);
        draw(context, width, height, time / 1000);
    };

    const tick = (time: number): void => {
        frame = requestAnimationFrame(tick);

        if (time - lastDraw >= FRAME_INTERVAL) {
            lastDraw = time;
            render(time);
        }
    };

    const update = (): void => {
        cancelAnimationFrame(frame);

        if (isOnScreen && !document.hidden) {
            if (prefersReducedMotion()) {
                render(4000);
            } else {
                frame = requestAnimationFrame(tick);
            }
        }
    };

    new ResizeObserver(() => {
        const ratio = Math.min(window.devicePixelRatio, 1.5);
        canvas.width = canvas.clientWidth * ratio;
        canvas.height = canvas.clientHeight * ratio;
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
        update();
    }).observe(canvas);

    new IntersectionObserver(([entry]) => {
        isOnScreen = entry.isIntersecting;
        update();
    }).observe(canvas);

    document.addEventListener('visibilitychange', update);
    query.addEventListener('change', update);
    document.addEventListener('themechange', update);
}

export const accentColor = (): string => getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();

/**
 * Runs once the intro is completely gone: faded out and removed from the page, whether it played to the end or
 * was skipped. Without an intro it runs at once.
 */
export function afterIntroGone(callback: () => void): void {
    const intro = document.getElementById('fi-intro');

    if (!intro?.parentNode) {
        callback();

        return;
    }

    const observer = new MutationObserver(() => {
        if (!intro.isConnected) {
            observer.disconnect();
            callback();
        }
    });
    observer.observe(intro.parentNode, { childList: true });
}
