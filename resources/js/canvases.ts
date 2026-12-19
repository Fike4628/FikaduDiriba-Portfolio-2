import { accentColor, animateCanvas } from './motion';

/** A slowly turning dotted globe, evenly covered using a Fibonacci spiral. */
function initGlobe(canvas: HTMLCanvasElement): void {
    const count = window.innerWidth < 640 ? 1100 : 2600;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const points = Array.from({ length: count }, (_, index) => {
        const y = 1 - (index / (count - 1)) * 2;

        return { y, radius: Math.sqrt(1 - y * y), angle: index * goldenAngle };
    });
    let color = accentColor();
    document.addEventListener('themechange', () => (color = accentColor()));

    animateCanvas(canvas, (context, width, height, seconds) => {
        const radius = Math.min(width / 2, height) * 0.96;
        context.fillStyle = color;

        for (const point of points) {
            const angle = point.angle + seconds * 0.08;
            const z = Math.cos(angle) * point.radius;

            if (z < -0.15 || point.y < -0.1) {
                continue;
            }

            context.globalAlpha = 0.15 + (1 - Math.max(z, 0)) * 0.6;
            context.fillRect(width / 2 + Math.sin(angle) * point.radius * radius, height - point.y * radius, 1.6, 1.6);
        }

        context.globalAlpha = 1;
    });
}

export function initCanvases(): void {
    document.querySelectorAll<HTMLCanvasElement>('canvas[data-globe]').forEach(initGlobe);
}
