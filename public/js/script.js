const cards = document.querySelectorAll('.car-card');
const nextButton = document.querySelector('.next');
const previousButton = document.querySelector('.previous');

let currentCard = 0;
let isAnimating = false;

function setCard(card, className) {
    card.className = 'car-card ' + className;
}

function showCards() {
    cards.forEach(card => setCard(card, 'hidden-card'));

    const left = (currentCard - 1 + cards.length) % cards.length;
    const right = (currentCard + 1) % cards.length;

    setCard(cards[left], 'left-card');
    setCard(cards[currentCard], 'center-card');
    setCard(cards[right], 'right-card');
}

function rotate(direction) {
    if (isAnimating || cards.length < 3) return;
    isAnimating = true;

    const left = (currentCard - 1 + cards.length) % cards.length;
    const right = (currentCard + 1) % cards.length;

    if (direction === 'next') {
        const newRight = (currentCard + 2) % cards.length;

        setCard(cards[newRight], 'right-card entering-right');
        void cards[newRight].offsetWidth;

        setCard(cards[left], 'hidden-card leaving-left');
        setCard(cards[currentCard], 'left-card');
        setCard(cards[right], 'center-card');
        setCard(cards[newRight], 'right-card');

        currentCard = (currentCard + 1) % cards.length;
    } else {
        const newLeft = (currentCard - 2 + cards.length) % cards.length;

        setCard(cards[newLeft], 'left-card entering-left');
        void cards[newLeft].offsetWidth;

        setCard(cards[right], 'hidden-card leaving-right');
        setCard(cards[currentCard], 'right-card');
        setCard(cards[left], 'center-card');
        setCard(cards[newLeft], 'left-card');

        currentCard = (currentCard - 1 + cards.length) % cards.length;
    }

    setTimeout(() => {
        isAnimating = false;
    }, 350);
}

if (nextButton && previousButton && cards.length >= 3) {
    nextButton.addEventListener('click', () => rotate('next'));
    previousButton.addEventListener('click', () => rotate('prev'));
    showCards();
}

const cars = [
    { name: 'Lada Granta', price: '350–650 тыс. ₽', max: 650000, gearbox: ['manual', 'automatic'], drive: ['city', 'both'], economy: 5, body: 'sedan', passengers: 4, priority: ['reliability'], photo: 'images/car7.webp', text: 'Простой и понятный автомобиль с доступными запчастями.' },
    { name: 'Renault Logan', price: '400–750 тыс. ₽', max: 750000, gearbox: ['manual', 'automatic'], drive: ['city', 'highway', 'both'], economy: 5, body: 'sedan', passengers: 5, priority: ['reliability'], photo: 'images/car8.webp', text: 'Практичный седан с просторным салоном и большим багажником.' },
    { name: 'Hyundai Solaris', price: '550–950 тыс. ₽', max: 950000, gearbox: ['manual', 'automatic'], drive: ['city', 'highway', 'both'], economy: 4, body: 'sedan', passengers: 4, priority: ['reliability', 'comfort'], photo: 'images/car9.webp', text: 'Универсальный компактный автомобиль для города и трассы.' },
    { name: 'Kia Rio', price: '550–950 тыс. ₽', max: 950000, gearbox: ['manual', 'automatic'], drive: ['city', 'highway', 'both'], economy: 4, body: 'hatch', passengers: 4, priority: ['style', 'reliability'], photo: 'images/car10.webp', text: 'Манёвренная модель с современным дизайном и удобным салоном.' },
    { name: 'Volkswagen Polo', price: '600 тыс. – 1 млн ₽', max: 1000000, gearbox: ['manual', 'automatic'], drive: ['city', 'highway', 'both'], economy: 4, body: 'sedan', passengers: 4, priority: ['comfort', 'reliability'], photo: 'images/car11.webp', text: 'Сдержанный дизайн, понятное управление и хороший баланс.' },
    { name: 'Skoda Rapid', price: '650 тыс. – 1,1 млн ₽', max: 1100000, gearbox: ['manual', 'automatic'], drive: ['city', 'highway', 'both'], economy: 4, body: 'sedan', passengers: 5, priority: ['comfort'], photo: 'images/car12.png', text: 'Практичный лифтбек с вместительным багажником.' },
    { name: 'Toyota Corolla', price: '700 тыс. – 1,3 млн ₽', max: 1300000, gearbox: ['manual', 'automatic'], drive: ['city', 'highway', 'both'], economy: 4, body: 'sedan', passengers: 5, priority: ['reliability', 'comfort'], photo: 'images/car13.webp', text: 'Комфортный седан для ежедневных поездок и путешествий.' },
    { name: 'Nissan Note', price: '500–850 тыс. ₽', max: 850000, gearbox: ['automatic', 'manual'], drive: ['city', 'both'], economy: 5, body: 'hatch', passengers: 4, priority: ['comfort'], photo: 'images/car14.webp', text: 'Компактный кузов и практичный салон для городской жизни.' },
    { name: 'Ford Focus', price: '450–850 тыс. ₽', max: 850000, gearbox: ['manual', 'automatic'], drive: ['city', 'highway', 'both'], economy: 3, body: 'hatch', passengers: 4, priority: ['comfort', 'style'], photo: 'images/car15.webp', text: 'Комфортный автомобиль с приятной управляемостью.' },
    { name: 'Mazda 3', price: '650 тыс. – 1,2 млн ₽', max: 1200000, gearbox: ['manual', 'automatic'], drive: ['city', 'highway', 'both'], economy: 4, body: 'hatch', passengers: 4, priority: ['style'], photo: 'images/car16.jpg', text: 'Динамичный внешний вид и собранное поведение на дороге.' },
    { name: 'Honda Civic', price: '650 тыс. – 1,2 млн ₽', max: 1200000, gearbox: ['manual', 'automatic'], drive: ['city', 'highway', 'both'], economy: 4, body: 'hatch', passengers: 4, priority: ['style', 'reliability'], photo: 'images/car17.webp', text: 'Интересный вариант для тех, кому важны дизайн и управляемость.' },
    { name: 'Opel Astra', price: '450–850 тыс. ₽', max: 850000, gearbox: ['manual', 'automatic'], drive: ['city', 'highway', 'both'], economy: 3, body: 'hatch', passengers: 4, priority: ['comfort'], photo: 'images/car18.webp', text: 'Комфортный хэтчбек для ежедневных маршрутов.' },
    { name: 'Chevrolet Cruze', price: '450–800 тыс. ₽', max: 800000, gearbox: ['manual', 'automatic'], drive: ['city', 'highway', 'both'], economy: 3, body: 'sedan', passengers: 5, priority: ['comfort', 'style'], photo: 'images/car19.webp', text: 'Просторный салон и выразительный внешний вид.' },
    { name: 'Toyota Yaris', price: '500–850 тыс. ₽', max: 850000, gearbox: ['manual', 'automatic'], drive: ['city', 'both'], economy: 5, body: 'hatch', passengers: 4, priority: ['reliability'], photo: 'images/car20.webp', text: 'Небольшой городской автомобиль, удобный для парковки.' },
    { name: 'Hyundai i30', price: '500–900 тыс. ₽', max: 900000, gearbox: ['manual', 'automatic'], drive: ['city', 'highway', 'both'], economy: 4, body: 'hatch', passengers: 4, priority: ['comfort'], photo: 'images/car21.jpg', text: 'Практичный хэтчбек с удобной посадкой и хорошим обзором.' }
];

const picker = document.querySelector('#carPicker');
const savePickButton = document.querySelector('#savePick');
const savePickNote = document.querySelector('#savePickNote');
let lastPick = null;

async function readApiResponse(response, fallback) {
    let data = {};
    try {
        data = await response.json();
    } catch (error) {
        data = {};
    }

    if (!response.ok) {
        if (response.status === 404) {
            throw new Error('Сервер не знает этот адрес. Перезапусти Node.js (npm start) и обнови страницу.');
        }
        throw new Error(data.message || fallback);
    }

    return data;
}

function updateAnswerProgress() {
    const form = document.querySelector('#carPicker');
    if (!form) return;

    const names = ['budget', 'drive', 'gearbox', 'economy', 'body', 'passengers', 'priority'];
    let answered = 0;

    names.forEach(name => {
        if (form.querySelector(`input[name="${name}"]:checked`)) answered++;
    });

    const fill = document.querySelector('.picker-progress i');
    const label = document.querySelector('.picker-progress > span:last-of-type');

    if (fill) fill.style.width = (answered / names.length * 100) + '%';
    if (label) label.textContent = `${answered} / ${names.length} ОТВЕТОВ`;
}

const motionObserver = 'IntersectionObserver' in window
    ? new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                motionObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 })
    : null;

function watchMotion(element, delay) {
    if (!element || element.classList.contains('motion-item')) return;

    element.classList.add('motion-item');
    element.style.setProperty('--motion-delay', delay + 'ms');

    if (motionObserver) motionObserver.observe(element);
    else element.classList.add('is-visible');
}

if (picker) {
    picker.addEventListener('submit', event => {
        event.preventDefault();

        const get = name => {
            const selected = picker.querySelector(`input[name="${name}"]:checked`);
            return selected ? selected.value : '';
        };

        const answers = {
            budget: Number(get('budget')),
            drive: get('drive'),
            gearbox: get('gearbox'),
            economy: get('economy'),
            body: get('body'),
            passengers: get('passengers'),
            priority: get('priority')
        };

        let suitable = cars.filter(car => car.max <= answers.budget * 1.15);

        if (suitable.length < 3) suitable = cars.filter(car => car.max <= answers.budget * 1.45);
        if (suitable.length === 0) suitable = cars.slice(0, 5);

        suitable.forEach(car => {
            let score = 0;

            if (car.drive.includes(answers.drive)) score += 3;
            if (answers.gearbox === 'any' || car.gearbox.includes(answers.gearbox)) score += 3;
            if (answers.economy === 'high' && car.economy >= 4) score += 2;
            if (answers.economy === 'medium' && car.economy >= 3) score += 2;
            if (answers.economy === 'low') score += 1;
            if (answers.body === 'any' || car.body === answers.body) score += 2;
            if (answers.passengers === 'one' && car.passengers <= 4) score += 1;
            if (answers.passengers === 'family' && car.passengers >= 4) score += 2;
            if (answers.passengers === 'many' && car.passengers >= 5) score += 3;
            if (car.priority.includes(answers.priority)) score += 2;
            if (car.max <= answers.budget) score += 2;

            car.score = score;
        });

        suitable.sort((a, b) => b.score - a.score);

        const selected = suitable.slice(0, 5);
        const list = document.querySelector('#resultsList');
        list.innerHTML = '';

        selected.forEach((car, index) => {
            const card = document.createElement('article');
            card.className = 'result-card';

            const image = document.createElement('img');
            image.src = car.photo;
            image.alt = `Иллюстрация автомобиля ${car.name}`;
            image.loading = 'lazy';

            const imageWrap = document.createElement('div');
            imageWrap.className = 'result-photo';
            imageWrap.appendChild(image);

            const details = document.createElement('div');
            details.className = 'result-details';

            details.innerHTML = `
                <div class="result-top">
                    <span>ТВОЙ ВАРИАНТ / 0${index + 1}</span>
                    <span>СОВПАДЕНИЕ ${Math.min(98, 76 + car.score * 2)}%</span>
                </div>
                <h3>${car.name}</h3>
                <strong class="result-price">${car.price}</strong>
                <p>${car.text}</p>
                <div class="result-reason">
                    Подходит по твоим ответам: ${car.body === answers.body || answers.body === 'any' ? 'тип кузова' : 'характеристики'}, маршруты и приоритеты.
                </div>
            `;

            card.append(imageWrap, details);
            list.appendChild(card);
        });

        document.querySelector('#resultIntro').textContent =
            `Мы сравнили 15 моделей с твоими ответами. Вот ${selected.length} вариантов, с которых стоит начать знакомство.`;

        document.querySelector('#pickResults').hidden = false;

        watchMotion(document.querySelector('.results-heading'), 0);
        list.querySelectorAll('.result-card').forEach((card, index) => watchMotion(card, index * 110));

        const budgetInput = picker.querySelector('input[name="budget"]:checked');
        const budgetText = budgetInput
            ? (budgetInput.closest('label').querySelector('b')?.textContent.trim() || '')
            : '';

        lastPick = {
            title: budgetText ? `Подбор: ${budgetText}` : 'Мой подбор',
            budget: budgetText || '—',
            result: selected.map((car, index) => ({
                position: index + 1,
                name: car.name,
                price: car.price,
                match: Math.min(98, 76 + car.score * 2)
            }))
        };

        if (savePickButton) {
            savePickButton.hidden = false;
            savePickButton.disabled = false;
        }
        if (savePickNote) {
            savePickNote.textContent = '';
            savePickNote.classList.remove('is-ok');
        }

        document.querySelector('#pickResults').scrollIntoView({ behavior: 'smooth' });
    });

    if (savePickButton) {
        savePickButton.addEventListener('click', async () => {
            if (!lastPick) return;

            savePickButton.disabled = true;
            if (savePickNote) savePickNote.textContent = 'Сохраняем подбор…';

            try {
                const response = await fetch('/api/account/picks', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'same-origin',
                    body: JSON.stringify(lastPick)
                });
                const result = await readApiResponse(response, 'Не удалось сохранить подбор.');

                if (savePickNote) {
                    savePickNote.textContent = result.message || 'Подбор сохранён в личном кабинете.';
                    savePickNote.classList.add('is-ok');
                }
                savePickButton.innerHTML = 'ПОДБОР СОХРАНЁН ✓';
            } catch (error) {
                if (savePickNote) {
                    savePickNote.classList.remove('is-ok');
                    savePickNote.textContent = error.message;
                }
                savePickButton.disabled = false;
            }
        });
    }

    picker.addEventListener('change', updateAnswerProgress);
    updateAnswerProgress();

    const again = document.querySelector('#pickAgain');

    if (again) {
        again.addEventListener('click', () => {
            picker.reset();
            updateAnswerProgress();
            lastPick = null;
            if (savePickButton) {
                savePickButton.hidden = true;
                savePickButton.disabled = false;
                savePickButton.innerHTML = 'СОХРАНИТЬ ПОДБОР В КАБИНЕТ <span>↗</span>';
            }
            if (savePickNote) {
                savePickNote.textContent = '';
                savePickNote.classList.remove('is-ok');
            }
            document.querySelector('#pickResults').hidden = true;
            document.querySelector('#picker').scrollIntoView({ behavior: 'smooth' });
        });
    }
}

document.body.classList.add('motion-enabled');

const isSelectionPage = document.querySelector('.selection-page');
const firstSection = document.querySelector('main > section');

if (firstSection && !isSelectionPage) watchMotion(firstSection, 0);

document.querySelectorAll('main > section').forEach((section, index) => {
    if (section !== firstSection) watchMotion(section, Math.min(index * 70, 280));
});

watchMotion(document.querySelector('.header'), 0);
watchMotion(document.querySelector('.footer'), 0);

const revealGroups = [
    '.hero-placeholder', '.cars-section > h1', '.carousel', '.video-bottom',
    '.extra-section > h2', '.guide-text', '.guide-item', '.about-hero-content',
    '.about-decoration', '.about-info > *', '.about-features > h2', '.feature-card',
    '.about-motto > *', '.about-stats > h2', '.stat-item', '.reviews-heading',
    '.review-card', '.about-end > *', '.picker-heading', '.picker-progress',
    '.question-card', '.pick-submit', '.pick-tip', '.tip-index', '.tip-copy', '.tip-arrow'
];

revealGroups.forEach(selector => {
    document.querySelectorAll(selector).forEach((element, index) => {
        watchMotion(element, Math.min(index * 90, 450));
    });
});

if (isSelectionPage) {
    requestAnimationFrame(() => document.body.classList.add('page-loaded'));
}

const carDetails = {
    'ВАЗ-2101 «Жигули»': {
        year: '1970 год', type: 'Компактный седан',
        character: 'Простая конструкция и классическая заднеприводная компоновка.',
        story: 'Первый массовый автомобиль Волжского автозавода. Модель стала одной из самых узнаваемых машин страны и получила народное прозвище «копейка».',
        fact: 'За основу взяли Fiat 124, но конструкцию серьёзно адаптировали под местные дороги и условия эксплуатации.',
        forWho: 'Для тех, кому интересна история отечественного автопрома и классические автомобили.'
    },
    'ГАЗ-24 «Волга»': {
        year: 'С 1968 года', type: 'Большой седан',
        character: 'Просторный салон, длинный кузов и мягкий характер движения.',
        story: '«Волга» была заметным автомобилем своего времени. Её использовали как служебную машину, семейный автомобиль и основу для специальных версий.',
        fact: 'Модель стала одним из символов советского автомобильного дизайна второй половины XX века.',
        forWho: 'Для тех, кто любит большие классические седаны и автомобильную эстетику прошлых лет.'
    },
    'ВАЗ-2121 «Нива»': {
        year: 'С 1977 года', type: 'Компактный внедорожник',
        character: 'Постоянный полный привод и конструкция, рассчитанная на плохие дороги.',
        story: '«Нива» создавалась как небольшой автомобиль повышенной проходимости, который оставался достаточно компактным для повседневной эксплуатации.',
        fact: 'Модель получила известность и за пределами СССР благодаря своим внедорожным возможностям.',
        forWho: 'Для любителей поездок за город, природы и автомобилей с внедорожным характером.'
    },
    '«Москвич-412»': {
        year: 'С 1967 года', type: 'Седан малого класса',
        character: 'Классические пропорции, задний привод и простой салон.',
        story: '«Москвич-412» стал одной из важных моделей завода АЗЛК. Автомобиль выпускался в разных версиях и участвовал в международных ралли и марафонах.',
        fact: 'Спортивные выступления помогли модели получить известность среди поклонников автоспорта.',
        forWho: 'Для тех, кому нравятся классические седаны и история советского автоспорта.'
    },
    'ЗАЗ-968 «Запорожец»': {
        year: 'С 1971 года', type: 'Малолитражный автомобиль',
        character: 'Компактный кузов и необычная заднемоторная компоновка.',
        story: '«Запорожец» был небольшим доступным автомобилем. Его легко узнать по характерной форме кузова и особенностям конструкции.',
        fact: 'Двигатель располагался сзади и имел воздушное охлаждение — необычное решение для массовой легковой машины.',
        forWho: 'Для тех, кто любит необычные конструкции, компактные машины и автомобильную историю.'
    },
    'ГАЗ-69': {
        year: 'С 1953 года', type: 'Внедорожник',
        character: 'Рамная конструкция, полный привод и утилитарный характер.',
        story: 'ГАЗ-69 разрабатывался для сложных дорожных условий и широко использовался в хозяйстве, экспедициях и служебных целях.',
        fact: 'Автомобиль выпускался также в вариантах с разным количеством дверей и посадочных мест.',
        forWho: 'Для поклонников настоящих внедорожников и техники с военной и экспедиционной историей.'
    }
};

function createCarModal() {
    const existing = document.querySelector('.car-modal');
    if (existing) return existing;

    const modal = document.createElement('div');
    modal.className = 'car-modal';
    modal.hidden = true;
    modal.setAttribute('aria-hidden', 'true');
    modal.innerHTML = `
        <div class="car-modal-panel" role="dialog" aria-modal="true" aria-labelledby="carModalTitle" tabindex="-1">
            <button class="car-modal-close" type="button" aria-label="Закрыть окно">×</button>
            <div class="car-modal-image-wrap">
                <img class="car-modal-image" src="" alt="">
                <span class="car-modal-image-tag">АВТОГИД / АРХИВ ЛЕГЕНД</span>
            </div>
            <div class="car-modal-content">
                <div class="car-modal-kicker">ДОСЬЕ НА АВТОМОБИЛЬ <span></span></div>
                <h2 id="carModalTitle"></h2>
                <p class="car-modal-story"></p>
                <div class="car-modal-facts"></div>
                <div class="car-modal-fact car-modal-fun"><b>ИНТЕРЕСНЫЙ ФАКТ</b><p></p></div>
                <div class="car-modal-forwho"></div>
                <button class="car-modal-done" type="button">ЗАКРЫТЬ ДОСЬЕ <span>↗</span></button>
            </div>
        </div>
    `;

    document.body.appendChild(modal);
    return modal;
}

const carModal = document.querySelector('.car-card') ? createCarModal() : null;
let lastCarLink = null;
let carModalTimer = null;

function openCarDetails(link) {
    if (!carModal) return;

    const card = link.closest('.car-card');
    if (!card) return;

    const title = card.querySelector('h2')?.textContent.trim() || 'Автомобиль';
    const image = card.querySelector('img');
    const data = carDetails[title] || {
        year: 'Классическая модель',
        type: 'Легковой автомобиль',
        character: 'Одна из интересных моделей автомобильной истории.',
        story: 'Эта машина стала частью автомобильной культуры своего времени.',
        fact: 'У каждой исторической модели есть свои конструктивные особенности и интересная история.',
        forWho: 'Для любителей автомобильной истории.'
    };

    lastCarLink = link;

    const modalTitle = carModal.querySelector('#carModalTitle');
    const modalStory = carModal.querySelector('.car-modal-story');
    const modalImage = carModal.querySelector('.car-modal-image');
    const modalKicker = carModal.querySelector('.car-modal-kicker span');
    const modalFun = carModal.querySelector('.car-modal-fun p');
    const modalForWho = carModal.querySelector('.car-modal-forwho');
    const factsBox = carModal.querySelector('.car-modal-facts');

    modalTitle.textContent = title;
    modalStory.textContent = data.story;
    modalImage.src = image ? image.src : '';
    modalImage.alt = title;
    modalKicker.textContent = ` / 0${Array.from(cards).indexOf(card) + 1}`;
    modalFun.textContent = data.fact;
    modalForWho.textContent = data.forWho;

    factsBox.innerHTML = '';
    [
        ['ГОД / ЭПОХА', data.year],
        ['ТИП', data.type],
        ['ХАРАКТЕР', data.character]
    ].forEach(([label, value]) => {
        const fact = document.createElement('div');
        fact.className = 'car-modal-fact';
        fact.innerHTML = `<b>${label}</b><p>${value}</p>`;
        factsBox.appendChild(fact);
    });

    clearTimeout(carModalTimer);
    carModal.hidden = false;
    carModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');

    requestAnimationFrame(() => {
        carModal.classList.add('is-open');
        carModal.querySelector('.car-modal-panel').focus();
    });
}

function closeCarDetails() {
    if (!carModal || carModal.hidden) return;

    carModal.classList.remove('is-open');
    carModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');

    carModalTimer = setTimeout(() => {
        carModal.hidden = true;
        if (lastCarLink) lastCarLink.focus();
    }, 350);
}

if (carModal) {
    document.querySelectorAll('.car-card a[href="#car-info"]').forEach(link => {
        link.addEventListener('click', event => {
            event.preventDefault();
            openCarDetails(link);
        });
    });

    carModal.addEventListener('click', event => {
        if (event.target === carModal) closeCarDetails();
    });

    carModal.querySelector('.car-modal-close').addEventListener('click', closeCarDetails);
    carModal.querySelector('.car-modal-done').addEventListener('click', closeCarDetails);

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') closeCarDetails();
    });
}

document.addEventListener('DOMContentLoaded', () => {
    const quizQuestion = document.querySelector('#quizQuestion');
    const quizAnswers = document.querySelector('#quizAnswers');

    if (!quizQuestion || !quizAnswers) return;

    const questions = [
        {
            topic: 'ПЕРЕКРЁСТОК',
            question: 'На перекрёстке равнозначных дорог нет знаков приоритета. Кому нужно уступить?',
            answers: ['Транспорту, приближающемуся справа', 'Транспорту, который едет быстрее', 'Никому: кто первым подъехал, тот и едет'],
            correct: 0,
            explanation: 'На перекрёстке равнозначных дорог действует правило «помехи справа»: водитель должен уступить транспортным средствам, приближающимся справа.'
        },
        {
            topic: 'ПЕШЕХОДЫ',
            question: 'Ты подъезжаешь к нерегулируемому пешеходному переходу. Пешеход уже вступил на проезжую часть. Как поступить?',
            answers: ['Посигналить, чтобы пешеход ускорился', 'Уступить дорогу пешеходу', 'Объехать пешехода, если есть место'],
            correct: 1,
            explanation: 'Водитель должен уступить дорогу пешеходам, переходящим проезжую часть по нерегулируемому пешеходному переходу.'
        },
        {
            topic: 'БЕЗОПАСНОСТЬ',
            question: 'Во время движения пассажир на заднем сиденье не пристегнулся. Что нужно сделать?',
            answers: ['Продолжить движение, если дорога пустая', 'Попросить пристегнуться и начинать движение только после этого', 'Пристёгиваться должны только водитель и передний пассажир'],
            correct: 1,
            explanation: 'Ремнями безопасности должны быть пристёгнуты водитель и пассажиры, если автомобиль оборудован ими. Перед поездкой проверь всех.'
        },
        {
            topic: 'ДОРОЖНЫЕ ЗНАКИ',
            question: 'Что означает круглый знак с красной каймой и числом 40 внутри?',
            answers: ['Рекомендуемую скорость 40 км/ч', 'Минимальную скорость 40 км/ч', 'Запрет движения со скоростью выше 40 км/ч'],
            correct: 2,
            explanation: 'Это знак ограничения максимальной скорости. Он запрещает движение со скоростью выше указанной на знаке.'
        },
        {
            topic: 'НАЧАЛО ДВИЖЕНИЯ',
            question: 'Перед началом движения от края дороги водитель должен:',
            answers: ['Убедиться в безопасности и подать сигнал поворота', 'Сразу выехать, если включён двигатель', 'Подать звуковой сигнал и начать движение'],
            correct: 0,
            explanation: 'Перед началом движения водитель обязан убедиться, что манёвр безопасен и не создаёт помех другим участникам движения, а также подать соответствующий сигнал.'
        }
    ];

    let current = 0;
    let score = 0;
    let answered = false;
    let finished = false;

    const counter = document.querySelector('#questionCounter');
    const feedback = document.querySelector('#quizFeedback');
    const nextButton = document.querySelector('#nextQuestion');
    const hint = document.querySelector('#quizHint');
    const scoreNumber = document.querySelector('#scoreNumber');
    const progress = document.querySelector('#quizProgress');

    function showQuestion() {
        answered = false;
        finished = false;

        const item = questions[current];

        counter.textContent = `ВОПРОС 0${current + 1} / 05`;
        quizQuestion.innerHTML = `<span class="quiz-topic">${item.topic}</span><h3>${item.question}</h3>`;
        quizAnswers.innerHTML = '';

        item.answers.forEach((answer, index) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'quiz-answer';
            button.textContent = answer;
            button.addEventListener('click', () => chooseAnswer(index));
            quizAnswers.appendChild(button);
        });

        feedback.hidden = true;
        feedback.innerHTML = '';

        nextButton.disabled = true;
        nextButton.innerHTML = 'ДАЛЬШЕ <span>→</span>';

        hint.textContent = 'Выбери один вариант ответа';
        progress.style.width = `${(current / questions.length) * 100}%`;
    }

    function chooseAnswer(index) {
        if (answered) return;
        answered = true;

        const item = questions[current];
        const buttons = quizAnswers.querySelectorAll('button');

        buttons.forEach((button, buttonIndex) => {
            button.disabled = true;
            if (buttonIndex === item.correct) button.classList.add('correct');
            else if (buttonIndex === index) button.classList.add('wrong');
        });

        if (index === item.correct) {
            score++;
            scoreNumber.textContent = score;
            feedback.innerHTML = `<strong>Верно. Хорошая работа!</strong>${item.explanation}`;
        } else {
            feedback.innerHTML = `<strong>Не совсем. Запомни этот момент.</strong>${item.explanation}`;
        }

        feedback.hidden = false;
        nextButton.disabled = false;
        hint.textContent = 'Ответ зафиксирован';
        progress.style.width = `${((current + 1) / questions.length) * 100}%`;
    }

    nextButton.addEventListener('click', () => {
        if (finished) {
            current = 0;
            score = 0;
            scoreNumber.textContent = '0';
            showQuestion();
            return;
        }

        if (!answered) return;

        if (current < questions.length - 1) {
            current++;
            showQuestion();
        } else {
            showResult();
        }
    });

    function showResult() {
        finished = true;

        counter.textContent = 'ТРЕНИРОВКА ЗАВЕРШЕНА';

        const resultMessage = score === 5
            ? 'Отличная работа!'
            : score >= 3
                ? 'Хорошее начало. Повтори ошибки и попробуй ещё.'
                : 'Есть что повторить — это нормально.';

        quizQuestion.innerHTML = `<span class="quiz-topic">ТВОЙ РЕЗУЛЬТАТ</span><h3>${score} из ${questions.length} правильных ответов. ${resultMessage}</h3>`;
        quizAnswers.innerHTML = '';

        feedback.hidden = false;
        feedback.innerHTML = '<strong>Главное — понимать логику ПДД.</strong>Пройди тренировку ещё раз, чтобы закрепить материал.';

        nextButton.disabled = false;
        nextButton.textContent = 'ПРОЙТИ ЕЩЁ РАЗ ↻';

        hint.textContent = 'Тренировка окончена';
        progress.style.width = '100%';

        const saveQuiz = document.createElement('button');
        saveQuiz.type = 'button';
        saveQuiz.className = 'pick-save quiz-save';
        saveQuiz.innerHTML = 'СОХРАНИТЬ РЕЗУЛЬТАТ В КАБИНЕТ <span>↗</span>';

        const saveQuizNote = document.createElement('p');
        saveQuizNote.className = 'pick-save-note';
        saveQuizNote.setAttribute('aria-live', 'polite');

        saveQuiz.addEventListener('click', async () => {
            saveQuiz.disabled = true;
            saveQuizNote.classList.remove('is-ok');
            saveQuizNote.textContent = 'Сохраняем результат…';

            try {
                const response = await fetch('/api/account/quiz', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'same-origin',
                    body: JSON.stringify({ score, total: questions.length })
                });
                const result = await readApiResponse(response, 'Не удалось сохранить результат.');

                saveQuizNote.textContent = result.message || 'Результат тренировки сохранён.';
                saveQuizNote.classList.add('is-ok');
                saveQuiz.innerHTML = 'РЕЗУЛЬТАТ СОХРАНЁН ✓';
            } catch (error) {
                saveQuizNote.textContent = error.message;
                saveQuiz.disabled = false;
            }
        });

        quizAnswers.append(saveQuiz, saveQuizNote);
    }

    showQuestion();

    document.querySelectorAll('.sign-card').forEach(card => {
        card.addEventListener('click', () => card.classList.toggle('flipped'));
    });

    const revealItems = document.querySelectorAll(
        '.prep-hero-copy, .prep-dashboard, .prep-section-heading, ' +
        '.quiz-side, .quiz-main, .signs-heading, .sign-card, ' +
        '.checklist-stamp, .checklist-copy, .checklist-items, .prep-finish'
    );

    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('prep-visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12 });

        revealItems.forEach((element, index) => {
            element.classList.add('prep-reveal');
            element.style.setProperty('--prep-delay', `${(index % 4) * 90}ms`);
            observer.observe(element);
        });
    } else {
        revealItems.forEach(element => element.classList.add('prep-visible'));
    }
});