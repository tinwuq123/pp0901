document.addEventListener('DOMContentLoaded', async () => {
    try {
        const response = await fetch('/api/auth/me', { credentials: 'same-origin' });
        if (!response.ok) {
            const nextPage = encodeURIComponent(location.pathname.split('/').pop());
            location.replace(`login.html?next=${nextPage}`);
        }
    } catch (error) {
        document.body.innerHTML = `
            <main style="max-width:650px;margin:12vh auto;padding:30px;font-family:Arial,sans-serif;text-align:center">
                <h1>АвтоГид запускается через сервер</h1>
                <p>Для проверки аккаунта открой сайт через Node.js, а не через Live Server.</p>
                <a href="login.html">Перейти ко входу</a>
            </main>`;
    }
});