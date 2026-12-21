document.addEventListener('DOMContentLoaded', async () => {
    const form = document.querySelector('#carForm');
    const table = document.querySelector('#carsTable');
    const message = document.querySelector('#adminMessage');
    const cancel = document.querySelector('#cancelEdit');

    async function request(url, options = {}) {
        const response = await fetch(url, {
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            ...options
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Ошибка запроса');
        return data;
    }

    function escapeText(value) {
        return String(value || '').replace(/[&<>"']/g, char => ({
            '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#039;'
        })[char]);
    }

    async function loadCars() {
        try {
            const cars = await request('/api/admin/cars');
            table.innerHTML = '';
            if (!cars.length) {
                table.innerHTML = '<tr><td colspan="4">Пока нет автомобилей. Добавь первую запись.</td></tr>';
                return;
            }

            cars.forEach(car => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${escapeText(car.name)}</td>
                    <td>${escapeText(car.price)}</td>
                    <td>${escapeText(car.category)}</td>
                    <td><button type="button" class="admin-edit">Изменить</button>
                    <button type="button" class="admin-delete">Удалить</button></td>`;
                row.querySelector('.admin-edit').addEventListener('click', () => editCar(car));
                row.querySelector('.admin-delete').addEventListener('click', () => deleteCar(car.id));
                table.appendChild(row);
            });
        } catch (error) {
            message.textContent = error.message;
            if (error.message.includes('администратору')) location.href = 'account.html?denied=1';
        }
    }

    function editCar(car) {
        form.elements.id.value = car.id;
        form.elements.name.value = car.name;
        form.elements.price.value = car.price;
        form.elements.category_id.value = car.category_id;
        form.elements.image.value = car.image || '';
        form.elements.description.value = car.description;
        document.querySelector('#adminFormTitle').textContent = 'Редактировать автомобиль';
        cancel.hidden = false;
        form.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    function resetForm() {
        form.reset();
        form.elements.id.value = '';
        document.querySelector('#adminFormTitle').textContent = 'Добавить автомобиль';
        cancel.hidden = true;
    }

    form.addEventListener('submit', async event => {
        event.preventDefault();
        const data = Object.fromEntries(new FormData(form).entries());
        const id = data.id;
        delete data.id;

        try {
            const result = await request(id ? `/api/admin/cars/${id}` : '/api/admin/cars', {
                method: id ? 'PUT' : 'POST',
                body: JSON.stringify(data)
            });
            message.textContent = result.message;
            resetForm();
            loadCars();
        } catch (error) {
            message.textContent = error.message;
        }
    });

    async function deleteCar(id) {
        if (!confirm('Удалить этот автомобиль?')) return;
        try {
            const result = await request(`/api/admin/cars/${id}`, { method: 'DELETE' });
            message.textContent = result.message;
            loadCars();
        } catch (error) {
            message.textContent = error.message;
        }
    }

    cancel.addEventListener('click', resetForm);

    loadCars();
});