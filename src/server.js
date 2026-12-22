require('dotenv').config();

const express = require('express');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const ROOT = path.join(__dirname, '..');
const PUBLIC = path.join(ROOT, 'public');

app.use(express.json());
app.use(cookieParser());

const db = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'autogid',
    ssl: process.env.NODE_ENV === 'production'
        ? { minVersion: 'TLSv1.2' }
        : undefined,
    waitForConnections: true,
    connectionLimit: 10,
    charset: 'utf8mb4'
});


function createToken(user) {
    return jwt.sign(
        { id: user.id, role: user.role, name: user.name },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
    );
}

function setLoginCookie(res, token) {
    res.cookie('autogid_token', token, {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        maxAge: 7 * 24 * 60 * 60 * 1000
    });
}

function authRequired(req, res, next) {
    const token = req.cookies.autogid_token;
    if (!token) return res.status(401).json({ message: 'Сначала войди в аккаунт.' });

    try {
        req.user = jwt.verify(token, process.env.JWT_SECRET);
        next();
    } catch (error) {
        res.clearCookie('autogid_token');
        return res.status(401).json({ message: 'Сессия закончилась. Войди ещё раз.' });
    }
}

function pageAuthRequired(req, res, next) {
    const token = req.cookies.autogid_token;

    if (!token) {
        return res.redirect('/login.html?next=' + encodeURIComponent(req.originalUrl));
    }

    try {
        req.user = jwt.verify(token, process.env.JWT_SECRET);
        next();
    } catch (error) {
        res.clearCookie('autogid_token');
        return res.redirect('/login.html?next=' + encodeURIComponent(req.originalUrl));
    }
}

function adminRequired(req, res, next) {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Этот раздел доступен только администратору.' });
    }
    next();
}

function parseId(value) {
    const id = Number(value);
    return Number.isInteger(id) && id > 0 ? id : null;
}

async function ensureAdmin() {
    const email = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    const password = String(process.env.ADMIN_PASSWORD || '');
    if (!email || !password) return;

    const [existing] = await db.execute(
        'SELECT id, role_id, password_hash FROM users WHERE email = ?',
        [email]
    );

    const passwordMatches = existing.length
        ? await bcrypt.compare(password, existing[0].password_hash)
        : false;

    if (!existing.length) {
        const hash = await bcrypt.hash(password, 12);
        await db.execute(
            'INSERT INTO users (role_id, name, email, password_hash) VALUES (2, ?, ?, ?)',
            ['Администратор', email, hash]
        );
        console.log('Создан аккаунт администратора:', email);
        return;
    }

    if (existing[0].role_id === 2 && passwordMatches) return;

    const hash = passwordMatches ? existing[0].password_hash : await bcrypt.hash(password, 12);
    await db.execute(
        'UPDATE users SET role_id = 2, password_hash = ? WHERE id = ?',
        [hash, existing[0].id]
    );
    console.log(
        'Аккаунт администратора обновлён по .env:', email,
        passwordMatches ? '(сменилась только роль)' : '(пароль взят из ADMIN_PASSWORD)'
    );
}

async function ensureSchema() {
    const tables = [
        `CREATE TABLE IF NOT EXISTS user_cars (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id INT NOT NULL,
            brand VARCHAR(60) NOT NULL,
            model VARCHAR(80) NOT NULL,
            year SMALLINT DEFAULT NULL,
            plate VARCHAR(20) DEFAULT NULL,
            note VARCHAR(255) DEFAULT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )`,
        `CREATE TABLE IF NOT EXISTS user_picks (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id INT NOT NULL,
            title VARCHAR(150) NOT NULL,
            budget VARCHAR(60) NOT NULL,
            result TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )`,
        `CREATE TABLE IF NOT EXISTS user_quiz_results (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id INT NOT NULL,
            score TINYINT NOT NULL,
            total TINYINT NOT NULL DEFAULT 5,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )`
    ];

    for (const sql of tables) {
        await db.query(sql);
    }
}

function accountError(res, error, fallback) {
    console.error(error);
    if (error && error.code === 'ER_NO_SUCH_TABLE') {
        return res.status(500).json({
            message: 'Таблица личного кабинета не создана. Перезапусти сервер (npm start) — он создаст её сам, или выполни db/schema.sql.'
        });
    }
    res.status(500).json({ message: fallback });
}

app.post('/api/auth/register', async (req, res) => {
    try {
        const name = String(req.body.name || '').trim();
        const email = String(req.body.email || '').trim().toLowerCase();
        const password = String(req.body.password || '');

        if (name.length < 2 || name.length > 60) {
            return res.status(400).json({ message: 'Имя должно содержать от 2 до 60 символов.' });
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({ message: 'Укажи корректный email.' });
        }
        if (password.length < 8) {
            return res.status(400).json({ message: 'Пароль должен содержать минимум 8 символов.' });
        }

        const [exists] = await db.execute('SELECT id FROM users WHERE email = ?', [email]);
        if (exists.length) return res.status(409).json({ message: 'Аккаунт с таким email уже существует.' });

        const hash = await bcrypt.hash(password, 12);
        const [result] = await db.execute(
            'INSERT INTO users (role_id, name, email, password_hash) VALUES (1, ?, ?, ?)',
            [name, email, hash]
        );

        const user = { id: result.insertId, name, role: 'user' };
        setLoginCookie(res, createToken(user));
        res.status(201).json({ message: 'Аккаунт создан.', user });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Ошибка сервера при регистрации.' });
    }
});

app.post('/api/auth/login', async (req, res) => {
    try {
        const email = String(req.body.email || '').trim().toLowerCase();
        const password = String(req.body.password || '');

        const [rows] = await db.execute(
            `SELECT users.id, users.name, users.email, users.password_hash, roles.name AS role
             FROM users JOIN roles ON roles.id = users.role_id WHERE users.email = ?`,
            [email]
        );

        if (!rows.length || !(await bcrypt.compare(password, rows[0].password_hash))) {
            return res.status(401).json({ message: 'Неверный email или пароль.' });
        }

        const user = rows[0];
        setLoginCookie(res, createToken(user));
        res.json({ message: 'Вход выполнен.', user: { id: user.id, name: user.name, role: user.role } });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Ошибка сервера при входе.' });
    }
});

app.get('/api/auth/me', authRequired, async (req, res) => {
    try {
        const [rows] = await db.execute(
            `SELECT users.id, users.name, users.email, roles.name AS role
             FROM users JOIN roles ON roles.id = users.role_id WHERE users.id = ?`,
            [req.user.id]
        );

        if (!rows.length) {
            res.clearCookie('autogid_token');
            return res.status(401).json({ message: 'Аккаунт не найден.' });
        }

        res.json({ user: rows[0] });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Не удалось получить данные аккаунта.' });
    }
});

app.post('/api/auth/logout', (req, res) => {
    res.clearCookie('autogid_token');
    res.json({ message: 'Вы вышли из аккаунта.' });
});

app.get('/api/account/cars', authRequired, async (req, res) => {
    try {
        const [rows] = await db.execute(
            `SELECT id, brand, model, year, plate, note, created_at
             FROM user_cars WHERE user_id = ? ORDER BY id DESC`,
            [req.user.id]
        );
        res.json(rows);
    } catch (error) {
        accountError(res, error, 'Не удалось загрузить автомобили.');
    }
});

app.post('/api/account/cars', authRequired, async (req, res) => {
    try {
        const brand = String(req.body.brand || '').trim();
        const model = String(req.body.model || '').trim();
        const plate = String(req.body.plate || '').trim();
        const note = String(req.body.note || '').trim();
        const yearRaw = String(req.body.year || '').trim();

        if (brand.length < 1 || brand.length > 60) {
            return res.status(400).json({ message: 'Укажи марку автомобиля (до 60 символов).' });
        }
        if (model.length < 1 || model.length > 80) {
            return res.status(400).json({ message: 'Укажи модель автомобиля (до 80 символов).' });
        }

        let year = null;
        if (yearRaw) {
            year = Number(yearRaw);
            if (!Number.isInteger(year) || year < 1900 || year > 2100) {
                return res.status(400).json({ message: 'Год должен быть числом от 1900 до 2100.' });
            }
        }
        if (plate.length > 20) {
            return res.status(400).json({ message: 'Госномер не длиннее 20 символов.' });
        }
        if (note.length > 255) {
            return res.status(400).json({ message: 'Заметка не длиннее 255 символов.' });
        }

        const [result] = await db.execute(
            'INSERT INTO user_cars (user_id, brand, model, year, plate, note) VALUES (?, ?, ?, ?, ?, ?)',
            [req.user.id, brand, model, year, plate || null, note || null]
        );
        res.status(201).json({ id: result.insertId, message: 'Автомобиль добавлен в твой гараж.' });
    } catch (error) {
        accountError(res, error, 'Не удалось сохранить автомобиль.');
    }
});

app.put('/api/account/cars/:id', authRequired, async (req, res) => {
    try {
        const id = parseId(req.params.id);
        if (!id) return res.status(400).json({ message: 'Некорректный номер записи.' });

        const brand = String(req.body.brand || '').trim();
        const model = String(req.body.model || '').trim();
        const plate = String(req.body.plate || '').trim();
        const note = String(req.body.note || '').trim();
        const yearRaw = String(req.body.year || '').trim();

        if (brand.length < 1 || brand.length > 60 || model.length < 1 || model.length > 80) {
            return res.status(400).json({ message: 'Укажи марку и модель автомобиля.' });
        }

        let year = null;
        if (yearRaw) {
            year = Number(yearRaw);
            if (!Number.isInteger(year) || year < 1900 || year > 2100) {
                return res.status(400).json({ message: 'Год должен быть числом от 1900 до 2100.' });
            }
        }
        if (plate.length > 20 || note.length > 255) {
            return res.status(400).json({ message: 'Проверь длину госномера и заметки.' });
        }

        const [result] = await db.execute(
            'UPDATE user_cars SET brand=?, model=?, year=?, plate=?, note=? WHERE id=? AND user_id=?',
            [brand, model, year, plate || null, note || null, id, req.user.id]
        );
        if (!result.affectedRows) return res.status(404).json({ message: 'Запись не найдена.' });
        res.json({ message: 'Автомобиль обновлён.' });
    } catch (error) {
        accountError(res, error, 'Не удалось обновить автомобиль.');
    }
});

app.delete('/api/account/cars/:id', authRequired, async (req, res) => {
    try {
        const id = parseId(req.params.id);
        if (!id) return res.status(400).json({ message: 'Некорректный номер записи.' });

        const [result] = await db.execute(
            'DELETE FROM user_cars WHERE id = ? AND user_id = ?',
            [id, req.user.id]
        );
        if (!result.affectedRows) return res.status(404).json({ message: 'Запись не найдена.' });
        res.json({ message: 'Автомобиль удалён из гаража.' });
    } catch (error) {
        accountError(res, error, 'Не удалось удалить автомобиль.');
    }
});

app.get('/api/account/picks', authRequired, async (req, res) => {
    try {
        const [rows] = await db.execute(
            `SELECT id, title, budget, result, created_at
             FROM user_picks WHERE user_id = ? ORDER BY id DESC`,
            [req.user.id]
        );
        res.json(rows);
    } catch (error) {
        accountError(res, error, 'Не удалось загрузить подборы.');
    }
});

app.post('/api/account/picks', authRequired, async (req, res) => {
    try {
        const title = String(req.body.title || 'Мой подбор').trim().slice(0, 150);
        const budget = String(req.body.budget || '').trim().slice(0, 60);
        let result = req.body.result;

        if (Array.isArray(result)) result = JSON.stringify(result);
        result = String(result || '').trim();

        if (!result) return res.status(400).json({ message: 'Пустой результат подбора.' });
        if (result.length > 4000) return res.status(400).json({ message: 'Слишком большой результат подбора.' });

        const [inserted] = await db.execute(
            'INSERT INTO user_picks (user_id, title, budget, result) VALUES (?, ?, ?, ?)',
            [req.user.id, title || 'Мой подбор', budget || '—', result]
        );
        res.status(201).json({ id: inserted.insertId, message: 'Подбор сохранён в личном кабинете.' });
    } catch (error) {
        accountError(res, error, 'Не удалось сохранить подбор.');
    }
});

app.delete('/api/account/picks/:id', authRequired, async (req, res) => {
    try {
        const id = parseId(req.params.id);
        if (!id) return res.status(400).json({ message: 'Некорректный номер записи.' });

        const [result] = await db.execute(
            'DELETE FROM user_picks WHERE id = ? AND user_id = ?',
            [id, req.user.id]
        );
        if (!result.affectedRows) return res.status(404).json({ message: 'Запись не найдена.' });
        res.json({ message: 'Подбор удалён.' });
    } catch (error) {
        accountError(res, error, 'Не удалось удалить подбор.');
    }
});

app.get('/api/account/quiz', authRequired, async (req, res) => {
    try {
        const [rows] = await db.execute(
            `SELECT id, score, total, created_at
             FROM user_quiz_results WHERE user_id = ? ORDER BY id DESC LIMIT 30`,
            [req.user.id]
        );
        res.json(rows);
    } catch (error) {
        accountError(res, error, 'Не удалось загрузить тренировки.');
    }
});

app.post('/api/account/quiz', authRequired, async (req, res) => {
    try {
        const score = Number(req.body.score);
        const total = Number(req.body.total);

        if (!Number.isInteger(score) || !Number.isInteger(total) || total < 1 || total > 20 || score < 0 || score > total) {
            return res.status(400).json({ message: 'Некорректный результат тренировки.' });
        }

        const [result] = await db.execute(
            'INSERT INTO user_quiz_results (user_id, score, total) VALUES (?, ?, ?)',
            [req.user.id, score, total]
        );
        res.status(201).json({ id: result.insertId, message: 'Результат тренировки сохранён.' });
    } catch (error) {
        accountError(res, error, 'Не удалось сохранить результат.');
    }
});

app.delete('/api/account/quiz/:id', authRequired, async (req, res) => {
    try {
        const id = parseId(req.params.id);
        if (!id) return res.status(400).json({ message: 'Некорректный номер записи.' });

        const [result] = await db.execute(
            'DELETE FROM user_quiz_results WHERE id = ? AND user_id = ?',
            [id, req.user.id]
        );
        if (!result.affectedRows) return res.status(404).json({ message: 'Запись не найдена.' });
        res.json({ message: 'Запись удалена.' });
    } catch (error) {
        accountError(res, error, 'Не удалось удалить запись.');
    }
});

app.get('/api/admin/cars', authRequired, adminRequired, async (req, res) => {
    const [rows] = await db.execute(
        `SELECT cars.id, cars.name, cars.price, cars.description, cars.image,
                cars.category_id, car_categories.title AS category
         FROM cars JOIN car_categories ON car_categories.id = cars.category_id
         ORDER BY cars.id DESC`
    );
    res.json(rows);
});

app.get('/api/admin/categories', authRequired, adminRequired, async (req, res) => {
    const [rows] = await db.execute('SELECT id, title FROM car_categories ORDER BY id');
    res.json(rows);
});

app.post('/api/admin/cars', authRequired, adminRequired, async (req, res) => {
    const { name, price, description, image, category_id } = req.body;
    if (!name || !price || !description || !category_id) {
        return res.status(400).json({ message: 'Заполни название, цену, описание и категорию.' });
    }
    const [result] = await db.execute(
        'INSERT INTO cars (category_id, name, price, description, image) VALUES (?, ?, ?, ?, ?)',
        [Number(category_id), String(name).trim(), String(price).trim(), String(description).trim(), image || null]
    );
    res.status(201).json({ id: result.insertId, message: 'Автомобиль добавлен.' });
});

app.put('/api/admin/cars/:id', authRequired, adminRequired, async (req, res) => {
    const { name, price, description, image, category_id } = req.body;
    if (!name || !price || !description || !category_id) {
        return res.status(400).json({ message: 'Заполни все обязательные поля.' });
    }
    const [result] = await db.execute(
        'UPDATE cars SET category_id=?, name=?, price=?, description=?, image=? WHERE id=?',
        [Number(category_id), String(name).trim(), String(price).trim(), String(description).trim(), image || null, Number(req.params.id)]
    );
    if (!result.affectedRows) return res.status(404).json({ message: 'Запись не найдена.' });
    res.json({ message: 'Изменения сохранены.' });
});

app.delete('/api/admin/cars/:id', authRequired, adminRequired, async (req, res) => {
    const [result] = await db.execute('DELETE FROM cars WHERE id = ?', [Number(req.params.id)]);
    if (!result.affectedRows) return res.status(404).json({ message: 'Запись не найдена.' });
    res.json({ message: 'Автомобиль удалён.' });
});

app.get(['/selection.html', '/preparation.html', '/account.html'], pageAuthRequired, (req, res) => {
    res.sendFile(path.join(PUBLIC, req.path));
});

app.get('/admin.html', pageAuthRequired, (req, res) => {
    if (req.user.role !== 'admin') {
        return res.redirect('/account.html?denied=1');
    }
    res.sendFile(path.join(PUBLIC, 'admin.html'));
});

app.use(express.static(PUBLIC));

async function start() {
    try {
        await db.query('SELECT 1');
        await ensureSchema();
        await ensureAdmin();
        app.listen(PORT, '0.0.0.0', () => {
    console.log(`АвтоГид запущен на порту ${PORT}`);
});
    } catch (error) {
        if (error.code === 'ER_NO_SUCH_TABLE') {
            console.error('База подключена, но в ней нет обязательной таблицы:', error.message);
            console.error('Выполни весь файл db/schema.sql ещё раз — он создаст недостающие таблицы.');
        } else if (error.code === 'ER_BAD_DB_ERROR') {
            console.error('База данных autogid не найдена. Выполни файл db/schema.sql целиком.');
        } else {
            console.error('Не удалось подключиться к MySQL:', error.message);
        }
        process.exit(1);
    }
}

start();