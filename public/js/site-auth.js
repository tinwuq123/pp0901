document.addEventListener('DOMContentLoaded', async () => {
    const loginLink = document.querySelector('.navigation .login');
    const isLoginPage = /\/login\.html$/i.test(location.pathname);

    if (loginLink && !isLoginPage) {
        loginLink.href = 'login.html?next=' + encodeURIComponent(location.pathname + location.search);
    }

    if (!loginLink) return;

    let result = null;
    try {
        const response = await fetch('/api/auth/me', { credentials: 'same-origin' });
        if (response.ok) result = await response.json();
    } catch (error) {
        return;
    }

    if (!result || !result.user) return;

    const user = result.user;

    loginLink.textContent = user.name;
    loginLink.href = 'account.html';
    loginLink.title = 'Личный кабинет';
    loginLink.classList.add('user-name');

    const logoutLink = document.createElement('a');
    logoutLink.href = '#';
    logoutLink.className = 'nav-logout';
    logoutLink.textContent = 'выйти';
    logoutLink.addEventListener('click', async event => {
        event.preventDefault();
        try {
            await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' });
        } catch (error) {}
        location.href = 'index.html';
    });

    loginLink.after(logoutLink);
});