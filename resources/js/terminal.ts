import { profile, type ProjectEntry, type TimelineEntry } from './Fiqadu_profile';

const formatProject = ({ title, summary, technologies }: ProjectEntry): string => `${title}: ${summary} [${technologies.join(', ')}]`;

const formatEntry = ({ period, title, organization, detail }: TimelineEntry): string =>
    [period, [title, organization].filter(Boolean).join(', '), detail].filter(Boolean).join('  ');

const commands: Record<string, () => string[]> = {
    whoami: () => [`${profile.fullName}, ${profile.title}`, profile.introduction, profile.tagline],
    objective: () => [profile.objective],
    skills: () => [
        ...Object.entries(profile.skills).map(([group, items]) => `${group}: ${items.join(', ')}`),
        `languages: ${profile.languages.join(', ')}`,
    ],
    projects: () => profile.featuredProjects.map(formatProject),
    journey: () => [...profile.education, ...profile.journey].map(formatEntry),
    contact: () => [profile.email, profile.location, ...profile.links.map(({ label, url }) => `${label}: ${url}`)],
};

if (profile.futureProjects.length > 0) {
    commands.future = () => profile.futureProjects.map(formatProject);
}

/** A small interactive terminal on the About page, answered from Fiqadu_profile.ts. */
export function initTerminal(): void {
    const terminal = document.querySelector<HTMLElement>('[data-terminal]');
    const output = terminal?.querySelector<HTMLElement>('[data-terminal-output]');
    const form = terminal?.querySelector<HTMLFormElement>('form');
    const shortcuts = terminal?.querySelector<HTMLElement>('[data-terminal-shortcuts]');

    if (!terminal || !output || !form || !shortcuts) {
        return;
    }

    const print = (text: string, className: string): void => {
        const line = document.createElement('p');
        line.className = className;
        line.textContent = text;
        output.append(line);
    };

    const run = (input: string): void => {
        const name = input.trim().toLowerCase();

        if (name === 'clear') {
            output.replaceChildren();

            return;
        }

        print(`$ ${input}`, 'mt-3 text-accent');

        if (name === 'help') {
            print([...Object.keys(commands), 'clear'].join('  '), '');
        } else if (Object.hasOwn(commands, name)) {
            commands[name]().forEach((line) => print(line, ''));
        } else {
            print(`Unknown command: ${input}. Type "help" to see what I know.`, 'tone-error');
        }

        output.scrollTop = output.scrollHeight;
    };

    for (const name of Object.keys(commands)) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'min-h-9 rounded-md border border-line px-3 hover:border-accent hover:text-accent';
        button.textContent = name;
        button.addEventListener('click', () => run(name));
        shortcuts.append(button);
    }

    form.addEventListener('submit', (event) => {
        event.preventDefault();
        const input = form.elements.namedItem('command') as HTMLInputElement;

        if (input.value.trim() !== '') {
            run(input.value);
            input.value = '';
        }
    });

    terminal.hidden = false;
    run('whoami');
}
