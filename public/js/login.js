document.addEventListener('DOMContentLoaded', async () => {
    const loginForm = document.querySelector('#loginForm');
    const registerForm = document.querySelector('#registerForm');
    const tabs = document.querySelectorAll('.account-tab');

    const params = new URLSearchParams(location.search);
    const nextPage = params.get('next');

    let destination = '/index.html';

    if (nextPage) {
        try {
            const nextUrl = new URL(nextPage, location.origin);
            const allowedPages = ['/selection.html', '/preparation.html', '/account.html', '/admin.html'];

            if (nextUrl.origin === location.origin && allowedPages.includes(nextUrl.pathname)) {
                destination = nextUrl.pathname + nextUrl.search;
            }
        } catch (error) {
            destination = '/index.html';
        }
    }

    try {
        const check = await fetch('/api/auth/me');
        if (check.ok) {
            location.replace(destination);
            return;
        }
    } catch (error) {}

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const showRegister = tab.dataset.tab === 'register';
            loginForm.hidden = showRegister;
            registerForm.hidden = !showRegister;
            tabs.forEach(item => item.classList.toggle('active', item === tab));
        });
    });

    async function sendForm(form, url) {
        const message = form.querySelector('.account-message');
        const button = form.querySelector('.account-submit');
        const data = Object.fromEntries(new FormData(form).entries());

        message.textContent = '';
        button.disabled = true;

        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'same-origin',
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (!response.ok) {
                message.textContent = result.message || 'Не удалось выполнить запрос.';
                return;
            }

            message.textContent = 'Готово! Сейчас откроем нужную страницу.';
            location.href = destination;
        } catch (error) {
            message.textContent = 'Не удалось связаться с сервером. Проверь, запущен ли Node.js.';
        } finally {
            button.disabled = false;
        }
    }

    loginForm.addEventListener('submit', event => {
        event.preventDefault();
        sendForm(loginForm, '/api/auth/login');
    });

    registerForm.addEventListener('submit', event => {
        event.preventDefault();
        sendForm(registerForm, '/api/auth/register');
    });
});