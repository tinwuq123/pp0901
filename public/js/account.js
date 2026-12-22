document.addEventListener('DOMContentLoaded', async () => {
    const loginRedirect = 'login.html?next=' + encodeURIComponent('/account.html');

    const hello = document.querySelector('#cabinetHello');
    const adminLink = document.querySelector('#adminLink');
    const denied = document.querySelector('#cabinetDenied');
    const logoutButton = document.querySelector('#logoutButton');

    const carForm = document.querySelector('#userCarForm');
    const carSubmit = document.querySelector('#userCarSubmit');
    const carCancel = document.querySelector('#userCarCancel');
    const carMessage = document.querySelector('#userCarMessage');
    const carsList = document.querySelector('#carsList');
    const carsCount = document.querySelector('#carsCount');

    const picksList = document.querySelector('#picksList');
    const picksCount = document.querySelector('#picksCount');

    const quizList = document.querySelector('#quizList');
    const quizCount = document.querySelector('#quizCount');

    let cars = [];
    let picks = [];
    let quizResults = [];

    async function request(url, options = {}) {
        const response = await fetch(url, {
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            ...options
        });

        if (response.status === 401) {
            location.href = loginRedirect;
            throw new Error('Нужно войти в аккаунт.');
        }

        let data = {};
        try {
            data = await response.json();
        } catch (error) {
            data = {};
        }

        if (!response.ok) {
            if (response.status === 404) {
                throw new Error('Сервер не знает адрес личного кабинета. Перезапусти Node.js (npm start) и обнови страницу.');
            }
            throw new Error(data.message || 'Ошибка запроса.');
        }
        return data;
    }

    function formatDate(value) {
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) return '';
        return date.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' });
    }

    function emptyState(text) {
        const paragraph = document.createElement('p');
        paragraph.className = 'cabinet-empty';
        paragraph.textContent = text;
        return paragraph;
    }

    function actionButton(label, className, handler) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = className;
        button.textContent = label;
        button.addEventListener('click', handler);
        return button;
    }

    try {
        const { user } = await request('/api/auth/me');
        hello.textContent = `Привет, ${user.name}!`;
        if (user.role === 'admin') adminLink.hidden = false;
    } catch (error) {
        return;
    }

    if (new URLSearchParams(location.search).has('denied')) {
        denied.hidden = false;
    }

    logoutButton.addEventListener('click', async () => {
        logoutButton.disabled = true;
        try {
            await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' });
        } catch (error) {
        }
        location.href = 'index.html';
    });

    function resetCarForm() {
        carForm.reset();
        carForm.elements.id.value = '';
        carSubmit.innerHTML = 'ДОБАВИТЬ В ГАРАЖ <span>↗</span>';
        carCancel.hidden = true;
        carMessage.textContent = '';
    }

    function renderCars() {
        carsList.innerHTML = '';
        carsCount.textContent = String(cars.length);

        if (!cars.length) {
            carsList.append(emptyState('Гараж пока пуст. Добавь свою машину в форме выше — она появится здесь.'));
            return;
        }

        cars.forEach(car => {
            const item = document.createElement('div');
            item.className = 'cabinet-item';

            const body = document.createElement('div');
            body.className = 'cabinet-item-body';

            const title = document.createElement('strong');
            title.textContent = `${car.brand} ${car.model}`;

            const meta = document.createElement('span');
            meta.className = 'cabinet-item-meta';
            meta.textContent = [car.year, car.plate].filter(Boolean).join(' · ');

            const note = document.createElement('p');
            note.className = 'cabinet-item-note';
            note.textContent = car.note || '';

            body.append(title, meta);
            if (car.note) body.append(note);

            const actions = document.createElement('div');
            actions.className = 'cabinet-item-actions';
            actions.append(
                actionButton('Изменить', 'admin-edit', () => editCar(car)),
                actionButton('Удалить', 'admin-delete', () => deleteCar(car))
            );

            item.append(body, actions);
            carsList.append(item);
        });
    }

    function editCar(car) {
        carForm.elements.id.value = car.id;
        carForm.elements.brand.value = car.brand;
        carForm.elements.model.value = car.model;
        carForm.elements.year.value = car.year || '';
        carForm.elements.plate.value = car.plate || '';
        carForm.elements.note.value = car.note || '';
        carSubmit.innerHTML = 'СОХРАНИТЬ ИЗМЕНЕНИЯ <span>↗</span>';
        carCancel.hidden = false;
        carMessage.textContent = '';
        carForm.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    async function deleteCar(car) {
        if (!confirm(`Удалить ${car.brand} ${car.model} из гаража?`)) return;
        try {
            const result = await request(`/api/account/cars/${car.id}`, { method: 'DELETE' });
            carMessage.textContent = result.message;
            await loadCars();
        } catch (error) {
            carMessage.textContent = error.message;
        }
    }

    async function loadCars() {
        try {
            cars = await request('/api/account/cars');
            renderCars();
        } catch (error) {
            carsList.innerHTML = '';
            carsList.append(emptyState(error.message));
        }
    }

    carForm.addEventListener('submit', async event => {
        event.preventDefault();
        const data = Object.fromEntries(new FormData(carForm).entries());
        const id = data.id;
        delete data.id;

        carSubmit.disabled = true;
        carMessage.textContent = 'Сохраняем…';

        try {
            const result = await request(id ? `/api/account/cars/${id}` : '/api/account/cars', {
                method: id ? 'PUT' : 'POST',
                body: JSON.stringify(data)
            });
            resetCarForm();
            carMessage.textContent = result.message;
            await loadCars();
        } catch (error) {
            carMessage.textContent = error.message;
        } finally {
            carSubmit.disabled = false;
        }
    });

    carCancel.addEventListener('click', resetCarForm);

    function parsePick(result) {
        try {
            const parsed = JSON.parse(result);
            return Array.isArray(parsed) ? parsed : null;
        } catch (error) {
            return null;
        }
    }

    function renderPicks() {
        picksList.innerHTML = '';
        picksCount.textContent = String(picks.length);

        if (!picks.length) {
            picksList.append(emptyState('Пока нет сохранённых подборов. Пройди подбор и нажми «Сохранить подбор в кабинет».'));
            return;
        }

        picks.forEach(pick => {
            const item = document.createElement('div');
            item.className = 'cabinet-item cabinet-item-column';

            const body = document.createElement('div');
            body.className = 'cabinet-item-body';

            const title = document.createElement('strong');
            title.textContent = pick.title;

            const meta = document.createElement('span');
            meta.className = 'cabinet-item-meta';
            meta.textContent = [pick.budget !== '—' ? `бюджет: ${pick.budget}` : '', formatDate(pick.created_at)]
                .filter(Boolean)
                .join(' · ');

            body.append(title, meta);

            const parsed = parsePick(pick.result);
            if (parsed) {
                const list = document.createElement('ol');
                list.className = 'cabinet-pick-list';
                parsed.forEach(entry => {
                    const li = document.createElement('li');
                    li.textContent = `${entry.name} — ${entry.price}${entry.match ? ` · совпадение ${entry.match}%` : ''}`;
                    list.append(li);
                });
                body.append(list);
            } else if (pick.result) {
                const text = document.createElement('p');
                text.className = 'cabinet-item-note';
                text.textContent = pick.result;
                body.append(text);
            }

            const actions = document.createElement('div');
            actions.className = 'cabinet-item-actions';
            actions.append(
                actionButton('Удалить', 'admin-delete', () => deletePick(pick))
            );

            item.append(body, actions);
            picksList.append(item);
        });
    }

    async function deletePick(pick) {
        if (!confirm('Удалить сохранённый подбор?')) return;
        try {
            await request(`/api/account/picks/${pick.id}`, { method: 'DELETE' });
            await loadPicks();
        } catch (error) {
            picksList.prepend(emptyState(error.message));
        }
    }

    async function loadPicks() {
        try {
            picks = await request('/api/account/picks');
            renderPicks();
        } catch (error) {
            picksList.innerHTML = '';
            picksList.append(emptyState(error.message));
        }
    }

    function renderQuiz() {
        quizList.innerHTML = '';
        quizCount.textContent = String(quizResults.length);

        if (!quizResults.length) {
            quizList.append(emptyState('Тренировок пока нет. Пройди мини-экзамен на странице «Подготовка» и сохрани результат.'));
            return;
        }

        quizResults.forEach(entry => {
            const item = document.createElement('div');
            item.className = 'cabinet-item';

            const body = document.createElement('div');
            body.className = 'cabinet-item-body';

            const title = document.createElement('strong');
            title.textContent = `${entry.score} из ${entry.total} правильных`;

            const meta = document.createElement('span');
            meta.className = 'cabinet-item-meta';
            meta.textContent = formatDate(entry.created_at);

            body.append(title, meta);

            const actions = document.createElement('div');
            actions.className = 'cabinet-item-actions';
            actions.append(
                actionButton('Удалить', 'admin-delete', () => deleteQuiz(entry))
            );

            item.append(body, actions);
            quizList.append(item);
        });
    }

    async function deleteQuiz(entry) {
        if (!confirm('Удалить запись о тренировке?')) return;
        try {
            await request(`/api/account/quiz/${entry.id}`, { method: 'DELETE' });
            await loadQuiz();
        } catch (error) {
            quizList.prepend(emptyState(error.message));
        }
    }

    async function loadQuiz() {
        try {
            quizResults = await request('/api/account/quiz');
            renderQuiz();
        } catch (error) {
            quizList.innerHTML = '';
            quizList.append(emptyState(error.message));
        }
    }

    await Promise.all([loadCars(), loadPicks(), loadQuiz()]);
});