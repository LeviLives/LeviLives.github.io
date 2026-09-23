const navigationToggle = document.querySelector('.nav-toggle');
const navigation = document.querySelector('#site-nav');

if (navigationToggle && navigation) {
    const closeNavigation = () => {
        navigationToggle.setAttribute('aria-expanded', 'false');
        navigationToggle.querySelector('.sr-only').textContent = 'Open navigation';
        navigation.classList.remove('is-open');
    };

    navigationToggle.addEventListener('click', () => {
        const isOpen = navigationToggle.getAttribute('aria-expanded') === 'true';
        navigationToggle.setAttribute('aria-expanded', String(!isOpen));
        navigationToggle.querySelector('.sr-only').textContent = isOpen ? 'Open navigation' : 'Close navigation';
        navigation.classList.toggle('is-open', !isOpen);
    });

    navigation.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', closeNavigation);
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') closeNavigation();
    });
}

const year = document.querySelector('#current-year');
if (year) year.textContent = new Date().getFullYear();
