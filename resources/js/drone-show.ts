/**
 * Projects: a drone light show. Thousands of small lights take off from the city, write the project name in the
 * sky, then become the project picture. Choosing another project makes them fly again, and the pointer pushes them
 * apart over the picture. Drawn with WebGL; without it, or with reduced motion, the pictures simply show.
 */

import { afterIntroGone } from './motion';

type Attribute = 'a' | 'b' | 'c' | 'ca' | 'cc' | 's';
type Uniform = 'R' | 'T' | 'D' | 'cell' | 'push' | 'time' | 'M' | 'hue' | 'hi';
type Box = { x: number; y: number; w: number; h: number };
type Listen = <K extends keyof HTMLElementEventMap>(el: Element | null, n: K, f: (e: HTMLElementEventMap[K]) => void, o?: AddEventListenerOptions) => void;

const VERTEX = `
attribute vec2 a; attribute vec2 b; attribute vec2 c; attribute vec3 ca; attribute vec3 cc; attribute vec4 s;
uniform vec2 R; uniform float T, D, cell, push, time; uniform vec2 M; uniform vec3 hue, hi;
varying vec4 col; varying float sq;
float go(float x){ x = clamp(x, 0., 1.); return x * x * (3. - 2. * x); }
void main(){
  float p1 = go((T - s.x * .55) / .85), p2 = go((T - 2.0 - s.y * .5) / .95);
  vec2 p = mix(mix(a, b, p1), c, p2);
  float f1 = sin(p1 * 3.1416), f2 = sin(p2 * 3.1416), an = s.z * 6.2832 + T * 2.4;
  p += vec2(cos(an), sin(an * 1.3)) * (f1 * 130. + f2 * 90.) * (.25 + s.w);
  p.y -= f1 * 60. * s.w;
  float z = 1. + (f1 + f2) * (s.w - .35) * 1.1;
  vec2 mid = R * vec2(.5, .42); p = mid + (p - mid) * mix(1., z, .35);
  float still = p1 * (1. - p2);
  p += vec2(sin(time * 1.7 + s.z * 40.), cos(time * 1.4 + s.w * 40.)) * 1.3 * still;
  vec2 d = p - M; float L = length(d) + .01, r = 120.;
  float h = push * (1. - smoothstep(0., r, L));
  p += d / L * h * h * 30.;
  p += vec2(sin(time * 3. + s.x * 60.), cos(time * 3.3 + s.y * 60.)) * h * 7.;
  gl_Position = vec4(p.x / R.x * 2. - 1., 1. - p.y / R.y * 2., 0., 1.);
  float land = go((T - 2.75) / .35);
  gl_PointSize = D * mix((2.5 + s.w * 2.1) * z, cell * 1.12 * (1. - h * .25), p2 * p2 * p2);
  sq = land * (1. - h);
  vec3 k = mix(ca, mix(hue, hi, step(.62, s.w) * .85), p1); k = mix(k, cc, p2);
  float tw = .86 + .14 * sin(time * 5. + s.z * 90.);
  col = vec4(k * (1. + h * .55), mix(tw, 1., p2));
}`;

const FRAGMENT = `
precision mediump float; varying vec4 col; varying float sq;
void main(){ vec2 q = gl_PointCoord - .5; float l = length(q); float a = mix(smoothstep(.5, .18, l), 1., sq); gl_FragColor = vec4(col.rgb * a * col.a, a * col.a); }`;

export class DroneShow {
    private root: HTMLElement;
    private panels: HTMLElement[];
    private tabs: HTMLButtonElement[];
    private cv: HTMLCanvasElement;
    private now = 0;
    private t = 99;
    private mx = -9999;
    private my = -9999;
    private force = 0;
    private open = false;
    private live = false;
    private over = false;
    private seen = false;
    private stir = 0;
    private off = new AbortController();
    private raf = 0;
    private last = 0;
    private clock = 0;
    private trip = 0;
    private ro?: ResizeObserver;
    private io?: IntersectionObserver;
    private io2?: IntersectionObserver;
    private g!: WebGLRenderingContext;
    private buf = {} as Record<Attribute, WebGLBuffer>;
    private u = {} as Record<Uniform, WebGLUniformLocation | null>;
    private W = 0;
    private H = 0;
    private D = 1;
    private X = 0;
    private Y = 0;
    private N = 0;
    private cell = 0;
    private seed = new Float32Array(0);
    private a = new Float32Array(0);
    private b = new Float32Array(0);
    private c = new Float32Array(0);
    private ca = new Float32Array(0);
    private cc = new Float32Array(0);
    private tone: number[] | null = null;
    /** Colours of the current theme, read from CSS: the light the brightest drones turn to (--dr-hi) and their colour at take-off (--dr-glow). */
    private hi = [1, 1, 1];
    private glow = [1, 0.8, 0.5];

    constructor(root: HTMLElement) {
        this.root = root;
        this.panels = [...root.querySelectorAll<HTMLElement>('.dr-panel')];
        this.tabs = [...root.querySelectorAll<HTMLButtonElement>('.dr-tab')];
        this.cv = root.querySelector<HTMLCanvasElement>('.dr-sky')!;
        const on: Listen = (el, n, f, o) => el && el.addEventListener(n, f as EventListener, { signal: this.off.signal, ...o });
        this.tabs.forEach((b, i) => {
            on(b, 'click', () => this.show(i));
            on(b, 'keydown', (e) => {
                const d = ({ ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 } as Record<string, number>)[e.key];
                if (!d) return;
                e.preventDefault();
                const n = (i + d + this.tabs.length) % this.tabs.length;
                this.tabs[n].focus();
                this.show(n);
            });
        });
        on(root.querySelector('[data-dr-prev]'), 'click', () => this.show((this.now + this.panels.length - 1) % this.panels.length));
        on(root.querySelector('[data-dr-next]'), 'click', () => this.show((this.now + 1) % this.panels.length));
        this.mark();
        root.classList.add('dr-js');
        if (matchMedia('(prefers-reduced-motion: reduce)').matches || !this.gpu()) {
            root.classList.add('dr-clear');
            return;
        }
        this.live = true;
        this.paint();
        document.addEventListener('themechange', () => this.paint(), { signal: this.off.signal });
        on(
            root,
            'pointermove',
            (e) => {
                const b = root.getBoundingClientRect(),
                    k = b.width / root.offsetWidth || 1;
                this.mx = (e.clientX - b.left) / k;
                this.my = (e.clientY - b.top) / k;
                this.over = true;
                this.stir = 1;
            },
            { passive: true },
        );
        on(root, 'pointerleave', () => {
            this.over = false;
        });
        this.ro = new ResizeObserver(() => this.size());
        this.ro.observe(root);
        this.io = new IntersectionObserver((e) => {
            const x = e[e.length - 1];
            this.seen = x.isIntersecting;
        });
        this.io.observe(root);
        this.io2 = new IntersectionObserver(
            (e) => {
                if (e.some((x) => x.isIntersecting)) {
                    this.io2!.disconnect();
                    this.open = true;
                    this.fly(true);
                }
            },
            { threshold: 0.35 },
        );
        /* The show begins only once the intro has completely finished, when the picture is in view. */
        afterIntroGone(() => {
            if (!this.off.signal.aborted) this.io2?.observe(this.panels[0].querySelector('.dr-pic')!);
        });
        const tick = (n: number): void => {
            this.raf = requestAnimationFrame(tick);
            const dt = Math.min(0.05, (n - (this.last || n)) / 1000);
            this.last = n;
            if (this.seen) this.draw(dt);
        };
        this.raf = requestAnimationFrame(tick);
    }

    destroy(): void {
        this.off.abort();
        cancelAnimationFrame(this.raf);
        [this.ro, this.io, this.io2].forEach((o) => o && o.disconnect());
    }

    private mark(): void {
        this.tabs.forEach((t, i) => {
            t.setAttribute('aria-selected', String(i === this.now));
            t.tabIndex = i === this.now ? 0 : -1;
        });
        this.panels.forEach((p, i) => p.classList.toggle('dr-now', i === this.now));
        this.root.style.setProperty('--dr', this.panels[this.now].style.getPropertyValue('--c'));
        const t = this.tabs[this.now],
            l = t.parentElement!;
        if (l.scrollWidth > l.clientWidth) l.scrollTo({ left: t.offsetLeft - 20, behavior: 'smooth' });
    }

    private show(i: number): void {
        if (i === this.now) return;
        this.now = i;
        this.mark();
        if (this.live && this.open) this.fly(false);
    }

    private gpu(): boolean {
        const g = this.cv.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true });
        if (!g) return false;
        this.g = g;
        const mk = (t: number, s: string): WebGLShader => {
            const o = g.createShader(t)!;
            g.shaderSource(o, s);
            g.compileShader(o);
            return o;
        };
        const P = g.createProgram();
        g.attachShader(P, mk(g.VERTEX_SHADER, VERTEX));
        g.attachShader(P, mk(g.FRAGMENT_SHADER, FRAGMENT));
        g.linkProgram(P);
        if (!g.getProgramParameter(P, g.LINK_STATUS)) return false;
        g.useProgram(P);
        g.enable(g.BLEND);
        g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
        (
            [
                ['a', 2],
                ['b', 2],
                ['c', 2],
                ['ca', 3],
                ['cc', 3],
                ['s', 4],
            ] as [Attribute, number][]
        ).forEach(([n, k]) => {
            const l = g.getAttribLocation(P, n),
                b = g.createBuffer();
            g.bindBuffer(g.ARRAY_BUFFER, b);
            g.enableVertexAttribArray(l);
            g.vertexAttribPointer(l, k, g.FLOAT, false, 0, 0);
            this.buf[n] = b;
        });
        (['R', 'T', 'D', 'cell', 'push', 'time', 'M', 'hue', 'hi'] as Uniform[]).forEach((n) => {
            this.u[n] = g.getUniformLocation(P, n);
        });
        return true;
    }

    private put(n: Attribute, v: Float32Array): void {
        const g = this.g;
        g.bindBuffer(g.ARRAY_BUFFER, this.buf[n]);
        g.bufferData(g.ARRAY_BUFFER, v, g.DYNAMIC_DRAW);
    }

    private size(): void {
        const W = this.root.offsetWidth,
            H = this.root.offsetHeight;
        if (!W || (W === this.W && H === this.H)) return;
        const first = !this.W,
            wide = W !== this.W;
        this.W = W;
        this.H = H;
        const D = (this.D = Math.min(1.75, window.devicePixelRatio || 1));
        this.cv.width = W * D;
        this.cv.height = H * D;
        this.g.viewport(0, 0, W * D, H * D);
        if (wide) {
            const w = this.box().w;
            this.X = Math.round(w / (w < 600 ? 3 : 5.2));
            this.Y = Math.round(this.X / 2);
            this.N = this.X * this.Y;
            this.cell = w / this.X;
            const s = new Float32Array(this.N * 4);
            for (let i = 0; i < s.length; i++) s[i] = Math.random();
            this.put('s', s);
            this.a = new Float32Array(this.N * 2);
            this.b = new Float32Array(this.N * 2);
            this.c = new Float32Array(this.N * 2);
            this.ca = new Float32Array(this.N * 3);
            this.cc = new Float32Array(this.N * 3);
            this.seed = s;
            if (!first && this.open) {
                this.aim();
                this.a.set(this.c);
                this.ca.set(this.cc);
                this.send();
                this.t = 99;
            }
        }
    }

    private box(): Box {
        const p = this.panels[this.now].querySelector<HTMLElement>('.dr-pic')!;
        let x = 0,
            y = 0,
            e: HTMLElement | null = p;
        while (e && e !== this.root) {
            x += e.offsetLeft;
            y += e.offsetTop;
            e = e.offsetParent as HTMLElement | null;
        }
        return { x, y, w: p.offsetWidth, h: p.offsetHeight };
    }

    /** Orders lights by place, so they stream across the sky and do not jump at random. */
    private order(v: Float32Array): Uint32Array {
        const n = v.length / 2,
            k = new Float32Array(n),
            o = new Uint32Array(n);
        for (let i = 0; i < n; i++) {
            k[i] = v[i * 2] + Math.random() * 170;
            o[i] = i;
        }
        return o.sort((p, q) => k[p] - k[q]);
    }

    private aim(): Box {
        const { X, Y, N } = this,
            b = this.box(),
            img = this.panels[this.now].querySelector('img'),
            o = document.createElement('canvas');
        o.width = X;
        o.height = Y;
        const c = o.getContext('2d', { willReadFrequently: true })!;
        let px: Uint8ClampedArray | null = null;
        try {
            const k = Math.max(X / img!.naturalWidth, Y / img!.naturalHeight),
                w = img!.naturalWidth * k,
                h = img!.naturalHeight * k;
            c.drawImage(img!, (X - w) / 2, 0, w, h);
            px = c.getImageData(0, 0, X, Y).data;
        } catch {
            px = null;
        }
        const pos = new Float32Array(N * 2);
        for (let i = 0; i < N; i++) {
            pos[i * 2] = b.x + ((i % X) + 0.5) * (b.w / X);
            pos[i * 2 + 1] = b.y + (Math.floor(i / X) + 0.5) * (b.h / Y);
        }
        const r = this.order(pos),
            hue = this.hue();
        for (let i = 0; i < N; i++) {
            const j = r[i];
            this.c[i * 2] = pos[j * 2];
            this.c[i * 2 + 1] = pos[j * 2 + 1];
            for (let q = 0; q < 3; q++) this.cc[i * 3 + q] = px ? px[j * 4 + q] / 255 : hue[q] * 0.5;
        }
        return b;
    }

    private paint(): void {
        const css = getComputedStyle(this.root),
            rgb = (name: string, fallback: number[]): number[] => {
                const h = css.getPropertyValue(name).trim().slice(1);
                return h.length === 6 ? [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) : fallback;
            };
        this.hi = rgb('--dr-hi', [1, 1, 1]);
        this.glow = rgb('--dr-glow', [1, 0.8, 0.5]);
    }

    private hue(): number[] {
        const h = this.panels[this.now].style.getPropertyValue('--c').trim().slice(1);
        return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
    }

    /** The project name, written by the lights. */
    private write(b: Box): void {
        const words = this.panels[this.now].querySelector('h3')!.textContent!.trim().toUpperCase().split(' '),
            o = document.createElement('canvas'),
            w = (o.width = Math.round(b.w * 1.06)),
            h = (o.height = Math.round(b.h * 1.02)),
            c = o.getContext('2d', { willReadFrequently: true })!;
        const two = words.length > 1,
            cut = words.length > 2 && words[0].length < 7 ? 2 : 1,
            lines = two ? [words.slice(0, cut).join(' '), words.slice(cut).join(' ')] : words;
        const font = (s: number): string => s + 'px Anton, Impact, "Arial Narrow Bold", sans-serif';
        let s = h * 0.5;
        c.font = font(s);
        s = Math.min(s, (s * w * 0.97) / Math.max(...lines.map((l) => c.measureText(l).width)));
        c.font = font(s);
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillStyle = '#fff';
        lines.forEach((l, i) => c.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * s * 1.1));
        const d = c.getImageData(0, 0, w, h).data,
            hit: number[] = [];
        for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) if (d[(y * w + x) * 4 + 3] > 120) hit.push(x, y);
        const N = this.N,
            p = new Float32Array(N * 2),
            n = hit.length / 2,
            ox = b.x + (b.w - w) / 2,
            oy = b.y + (b.h - h) / 2;
        for (let i = 0; i < N; i++) {
            if (!n || i % 14 === 0) {
                p[i * 2] = this.W * Math.random();
                p[i * 2 + 1] = b.y - 60 + Math.random() * (b.h + 120);
            } else {
                const j = Math.floor(Math.random() * n) * 2;
                p[i * 2] = ox + hit[j] + Math.random() * 2;
                p[i * 2 + 1] = oy + hit[j + 1] + Math.random() * 2;
            }
        }
        const r = this.order(p);
        for (let i = 0; i < N; i++) {
            this.b[i * 2] = p[r[i] * 2];
            this.b[i * 2 + 1] = p[r[i] * 2 + 1];
        }
    }

    private fly(first: boolean): void {
        if (!this.N) this.size();
        const img = this.panels[this.now].querySelector('img'),
            id = ++this.trip;
        if (!img) {
            this.root.classList.add('dr-clear');
            return;
        }
        this.root.classList.remove('dr-clear');
        const go = (): void => {
            if (id !== this.trip) return;
            const { N, seed } = this,
                f = (x: number): number => {
                    x = Math.max(0, Math.min(1, x));
                    return x * x * (3 - 2 * x);
                };
            if (first)
                for (let i = 0; i < N; i++) {
                    this.a[i * 2] = this.W * (i / N) + (Math.random() - 0.5) * 60;
                    this.a[i * 2 + 1] = this.H - 70 + Math.random() * 60;
                    this.ca.set(this.glow, i * 3);
                }
            else
                for (let i = 0; i < N; i++) {
                    const p1 = f((this.t - seed[i * 4] * 0.55) / 0.85),
                        p2 = f((this.t - 2 - seed[i * 4 + 1] * 0.5) / 0.95);
                    for (let q = 0; q < 2; q++) {
                        const j = i * 2 + q;
                        this.a[j] += (this.b[j] - this.a[j]) * p1;
                        this.a[j] += (this.c[j] - this.a[j]) * p2;
                    }
                    for (let q = 0; q < 3; q++) {
                        const j = i * 3 + q;
                        this.ca[j] += ((p1 > 0.5 && this.tone ? this.tone[q] : this.ca[j]) - this.ca[j]) * p1;
                        this.ca[j] += (this.cc[j] - this.ca[j]) * p2;
                    }
                }
            this.write(this.aim());
            this.tone = this.hue();
            this.t = 0;
            this.send();
        };
        if (img.complete && img.naturalWidth) go();
        else {
            img.loading = 'eager';
            img.addEventListener('load', go, { once: true });
            img.addEventListener('error', () => this.root.classList.add('dr-clear'), { once: true });
        }
    }

    private send(): void {
        (['a', 'b', 'c', 'ca', 'cc'] as const).forEach((n) => this.put(n, this[n]));
    }

    private draw(dt: number): void {
        if (!this.N || !this.open) return;
        const g = this.g,
            u = this.u;
        this.t += dt;
        this.clock += dt;
        const done = this.t > 3.5;
        if (done) this.root.classList.add('dr-clear');
        const b = this.box(),
            near = this.over && this.mx > b.x - 60 && this.mx < b.x + b.w + 60 && this.my > b.y - 60 && this.my < b.y + b.h + 60;
        this.stir = Math.max(0, this.stir - dt * 1.4);
        this.force += ((near ? Math.min(1, this.stir * 1.6) : 0) - this.force) * Math.min(1, dt * 7);
        const pic = this.panels[this.now].querySelector<HTMLElement>('.dr-pic')!;
        pic.style.setProperty('--x', this.mx - b.x + 'px');
        pic.style.setProperty('--y', this.my - b.y + 'px');
        pic.style.setProperty('--r', (this.force * 120).toFixed(1) + 'px');
        g.clearColor(0, 0, 0, 0);
        g.clear(g.COLOR_BUFFER_BIT);
        if (done && this.t > 4.3 && this.force < 0.01) return;
        const h = this.tone || [1, 1, 1];
        g.uniform2f(u.R, this.W, this.H);
        g.uniform1f(u.T, Math.min(this.t, 9));
        g.uniform1f(u.D, this.D);
        g.uniform1f(u.cell, this.cell);
        g.uniform1f(u.push, this.force);
        g.uniform1f(u.time, this.clock % 1000);
        g.uniform2f(u.M, this.mx, this.my);
        g.uniform3f(u.hue, h[0], h[1], h[2]);
        g.uniform3f(u.hi, this.hi[0], this.hi[1], this.hi[2]);
        g.drawArrays(g.POINTS, 0, this.N);
    }
}

export function initDroneShow(): DroneShow[] {
    return [...document.querySelectorAll<HTMLElement>('.dr')].filter((el) => el.querySelector('.dr-panel')).map((el) => new DroneShow(el));
}
