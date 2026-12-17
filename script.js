const cards = document.querySelectorAll('.car-card');
const nextButton = document.querySelector('.next');
const previousButton = document.querySelector('.previous');

let currentCard = 0;
let isAnimating = false;

function setCard(card, className) {
    card.className = 'car-card ' + className;
}

function showCards() {
    cards.forEach(function(card) {
        setCard(card, 'hidden-card');
    });

    const left = (currentCard - 1 + cards.length) % cards.length;
    const right = (currentCard + 1) % cards.length;

    setCard(cards[left], 'left-card');
    setCard(cards[currentCard], 'center-card');
    setCard(cards[right], 'right-card');
}

function rotate(direction) {
    if (isAnimating) return;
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

    setTimeout(function() {
        isAnimating = false;
    }, 350);
}

nextButton.addEventListener('click', function() {
    rotate('next');
});

previousButton.addEventListener('click', function() {
    rotate('prev');
});

showCards();