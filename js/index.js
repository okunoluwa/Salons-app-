const button = document.getElementById('menuButton'), menu = document.getElementById('mobileNav');
const setMenu = open => { menu.classList.toggle('open', open); button.classList.toggle('active', open); button.setAttribute('aria-expanded', open); };
button.onclick = () => setMenu(!menu.classList.contains('open'));
menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
