// DEMO sign-in only: passwords are not stored or checked. Real accounts need a server.
const form = document.querySelector('form');
const dark = localStorage.getItem('theme') === 'dark';
document.body.classList.toggle('dark', dark);
document.querySelector('#themeToggle').onclick = () => localStorage.setItem('theme', document.body.classList.toggle('dark') ? 'dark' : 'light');
const page = location.pathname.split('/').pop();
form.onsubmit = e => {
  e.preventDefault();
  if (page === 'forget.html') return alert('Password reset needs a server, which this demo does not have yet.');
  const users = JSON.parse(localStorage.getItem('users')) || [];
  const email = form.querySelector('[type=email]').value.trim().toLowerCase();
  const type = form.querySelector('#userType').value;
  if (!type) return alert('Select a user type.');
  let user = users.find(u => u.email === email);
  if (page === 'register.html') {
    const [pass, again] = [...form.querySelectorAll('[type=password]')].map(i => i.value);
    if (pass !== again) return alert('Passwords do not match.');
    if (user) return alert('That email is already registered. Log in instead.');
    const [name, phone] = [...form.querySelectorAll('[type=text]')].map(i => i.value.trim());
    user = { name, phone, email, type };
    localStorage.setItem('users', JSON.stringify([...users, user]));
  } else if (!user || user.type !== type) return alert('No account found for that email and user type.');
  localStorage.setItem('user', JSON.stringify(user));
  location.href = type === 'provider' ? 'provider-dashboard.html' : 'dashboard.html';
};
