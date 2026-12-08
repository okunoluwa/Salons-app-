const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const load = (k, d) => JSON.parse(localStorage.getItem(k)) ?? d;
const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const page = location.pathname.split('/').pop();

// Example data: replace with real services, prices and staff
const SERVICES = [['Haircut & Styling','hair',250],['Bridal Makeup','makeup',900],['Manicure & Pedicure','nails',300],['Relaxing Massage','wellness',450]];
const STYLISTS = [['Sarah Johnson',0],['Emily Rose',1],['Lisa Martins',2],['Daniel Cooper',3]];

const toggle = $('#themeToggle');
const theme = dark => { document.body.classList.toggle('dark', dark); if (toggle) toggle.textContent = dark ? '☀️' : '🌙'; };
theme(localStorage.getItem('theme') === 'dark');
toggle?.addEventListener('click', () => { const d = !document.body.classList.contains('dark'); theme(d); localStorage.setItem('theme', d ? 'dark' : 'light'); });
const logout = () => localStorage.removeItem('user');
const user = load('user', null);

if (page === 'services.html') {
  const draw = cat => {
    $('.services-grid').innerHTML = SERVICES.map((s, i) => cat === 'all' || s[1] === cat ? `<div class="service-card"><h3>${s[0]}</h3><p class="price">R${s[2]}</p><a class="cta" href="booking.html?s=${i}">Book now</a></div>` : '').join('');
    $$('.filter-btn').forEach(b => b.classList.toggle('active', key(b) === cat));
  };
  const key = b => b.textContent.trim().toLowerCase().replace('massage', 'wellness');
  $$('.filter-btn').forEach(b => b.onclick = () => draw(key(b)));
  draw(new URLSearchParams(location.search).get('category') || 'all');
}

if (page === 'stylists.html') {
  const draw = () => {
    const q = $('#searchName').value.toLowerCase(), f = $('#searchService').value;
    $('#providersList').innerHTML = STYLISTS.filter(([n, s]) => n.toLowerCase().includes(q) && (!f || SERVICES[s][0] === f))
      .map(([n, s]) => `<div class="stylist-card"><h3>${n}</h3><p>${SERVICES[s][0]}</p><a class="cta" href="booking.html?s=${s}">Book now</a></div>`).join('') || '<p>No stylists match. Try another name or service.</p>';
  };
  $('#searchService').innerHTML = '<option value="">All services</option>' + SERVICES.map(s => `<option>${s[0]}</option>`).join('');
  $('#searchName').oninput = $('#searchService').onchange = draw;
  draw();
}

if (page === 'booking.html') {
  const svc = $('#serviceSelect'), who = $('#stylistSelect'), date = $('#dateSelect');
  let time = '';
  svc.innerHTML = '<option value="">Choose a service</option>' + SERVICES.map(s => `<option>${s[0]}</option>`).join('');
  const pre = SERVICES[new URLSearchParams(location.search).get('s')];
  if (pre) svc.value = pre[0];
  const now = new Date();
  date.min = new Date(now - now.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  const draw = () => {
    const taken = load('bookings', []).filter(b => b.stylist === who.value && b.date === date.value).map(b => b.time);
    $$('.time-btn').forEach(b => {
      const t = b.textContent;
      b.disabled = taken.includes(t) || new Date(`${date.value}T${t}`) < new Date();
      if (b.disabled && time === t) time = '';
      b.classList.toggle('active', t === time);
    });
    [['Service', svc], ['Stylist', who], ['Date', date]].forEach(([k, el]) => $('#summary' + k).textContent = el.value || 'None');
    $('#summaryTime').textContent = time || 'None';
  };
  svc.onchange = who.onchange = date.onchange = draw;
  $$('.time-btn').forEach(b => b.onclick = () => { time = b.textContent; draw(); });
  $('#confirmBooking').onclick = () => {
    if (!user) return location.href = 'login.html';
    draw();
    if (!svc.value || !who.value || !date.value || date.value < date.min || !time) return alert('Choose a service, stylist, future date and time.');
    save('bookings', [...load('bookings', []), { id: Date.now(), client: user.email, name: user.name, service: svc.value, stylist: who.value, date: date.value, time }]);
    location.href = 'appointment.html';
  };
  draw();
}

if (page === 'appointment.html' || page === 'provider-appointments.html') {
  const provider = page.startsWith('provider');
  const draw = () => {
    const all = load('bookings', []).filter(b => provider || b.client === user?.email).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    const past = b => new Date(`${b.date}T${b.time}`) < new Date();
    const row = b => `<li><span><strong>${esc(b.service)}</strong><br>${b.date} at ${b.time}, ${esc(provider ? b.name : b.stylist)}</span>${past(b) ? 'Past' : `<button data-id="${b.id}">Cancel</button>`}</li>`;
    const lists = provider ? [$('#appointmentsList')] : $$('.appointment-list');
    lists.forEach((el, i) => el.innerHTML = all.filter(b => past(b) === !!i).map(row).join('') || '<p>No appointments here yet.</p>');
    $$('[data-id]').forEach(btn => btn.onclick = () => { if (confirm('Cancel this appointment?')) { save('bookings', load('bookings', []).filter(b => b.id != btn.dataset.id)); draw(); } });
  };
  draw();
}

if (page === 'profile.html') {
  if (!user) location.href = 'login.html';
  else {
    const fields = { name: '#editName', email: '#editEmail', phone: '#editPhone', address: '#editAddress' };
    for (const k in fields) $(fields[k]).value = user[k] || '';
    $('#editEmail').readOnly = true;
    $('#profileName').textContent = user.name; $('#profileEmail').textContent = user.email;
    $('#saveProfileBtn').onclick = () => {
      for (const k in fields) user[k] = $(fields[k]).value.trim();
      save('user', user); save('users', load('users', []).map(u => u.email === user.email ? user : u)); location.reload();
    };
    $('#logoutBtn').onclick = () => { logout(); location.href = 'login.html'; };
  }
}

if (page === 'provider-services.html') {
  const draw = () => {
    $('#servicesList').innerHTML = load('myServices', []).map((s, i) => `<li>${esc(s.name)}, R${esc(s.price)}<button data-i="${i}">Remove</button></li>`).join('') || '<p>Add your first service above.</p>';
    $$('[data-i]').forEach(b => b.onclick = () => { const l = load('myServices', []); l.splice(b.dataset.i, 1); save('myServices', l); draw(); });
  };
  $('#addServiceBtn').onclick = () => {
    const name = $('#serviceName').value.trim(), price = Number($('#servicePrice').value);
    if (!name || !(price > 0)) return alert('Enter a service name and a price.');
    save('myServices', [...load('myServices', []), { name, price }]); $('#serviceName').value = $('#servicePrice').value = ''; draw();
  };
  draw();
}
