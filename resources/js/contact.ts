interface ContactResponse {
    message?: string;
    errors?: Record<string, string[]>;
}

/** Submits the contact form in place. Without JavaScript it posts normally. */
export function initContactForm(): void {
    const form = document.querySelector<HTMLFormElement>('[data-contact-form]');
    const status = form?.querySelector<HTMLElement>('[data-form-status]');
    const button = form?.querySelector<HTMLButtonElement>('[type="submit"]');
    const label = button?.querySelector<HTMLElement>('[data-label]');

    if (!form || !status || !button || !label) {
        return;
    }

    const card = form.closest<HTMLElement>('[data-contact]');
    const success = card?.querySelector<HTMLElement>('[data-contact-success]');

    /** Swaps the form and the confirmation, moving focus along so keyboard and screen reader users follow. */
    const showSuccess = (message: string): void => {
        if (!card || !success) {
            setStatus(message, 'success');

            return;
        }

        card.style.minHeight = `${card.offsetHeight}px`;
        success.querySelector('[data-success-text]')!.textContent = message;
        form.hidden = true;
        success.hidden = false;
        success.focus({ preventScroll: true });
    };

    success?.querySelector('[data-contact-again]')?.addEventListener('click', () => {
        success.hidden = true;
        form.hidden = false;
        (form.elements.namedItem('name') as HTMLElement).focus();
    });

    const idleLabel = label.textContent;

    const setError = (name: string, message: string): void => {
        const field = form.elements.namedItem(name);
        const error = form.querySelector<HTMLElement>(`#${name}-error`);

        if (field instanceof HTMLElement && error) {
            field.setAttribute('aria-invalid', String(message !== ''));
            error.textContent = message;
        }
    };

    const setStatus = (message: string, tone: 'success' | 'error'): void => {
        status.textContent = message;
        status.className = `tone-${tone}`;
    };

    form.noValidate = true;
    form.addEventListener('input', (event) => setError((event.target as HTMLInputElement).name, ''));

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        ['name', 'email', 'message'].forEach((name) => setError(name, ''));
        status.textContent = '';
        button.disabled = true;
        button.dataset.sending = '';
        label.textContent = 'Sending…';

        try {
            const response = await fetch(form.action, {
                method: 'POST',
                headers: { Accept: 'application/json' },
                body: new FormData(form),
            });
            const body = (await response.json().catch(() => ({}))) as ContactResponse;

            if (response.ok) {
                form.reset();
                showSuccess(body.message ?? 'Your message has been received.');
            } else if (response.status === 422 && body.errors) {
                const entries = Object.entries(body.errors);
                entries.forEach(([name, messages]) => setError(name, messages[0]));
                setStatus('Please check the highlighted fields.', 'error');
                button.disabled = false;
                (form.elements.namedItem(entries[0][0]) as HTMLElement | null)?.focus();
            } else if (response.status === 429) {
                setStatus('Too many messages in a short time. Please wait a minute and try again.', 'error');
            } else if (response.status === 503 && body.message) {
                // The mail server did not accept the message. The visitor's text stays in the form.
                setStatus(body.message, 'error');
            } else if (response.status === 419) {
                setStatus('This page has been open too long. Copy your message, reload and send it again.', 'error');
            } else {
                setStatus('Your message could not be sent. Please try again, or email me directly.', 'error');
            }
        } catch {
            setStatus('No connection. Check your internet and try again.', 'error');
        } finally {
            button.disabled = false;
            delete button.dataset.sending;
            label.textContent = idleLabel;
        }
    });
}
