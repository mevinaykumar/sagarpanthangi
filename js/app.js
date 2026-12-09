const PER_PAGE = 9;
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const parse = h => new DOMParser().parseFromString(h, 'text/html');
const posts = [...window.POSTS].sort((a, b) => b.date.localeCompare(a.date));
const cats = [...new Set(posts.map(p => p.category))].sort();
const IMG = window.DEFAULT_IMG || 'assets/post.png';
const picture = p => esc(p.image || IMG);
const avatar = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#ffc857"/><circle cx="50" cy="40" r="19" fill="#171b45"/><path d="M15 100c3-50 67-50 70 0" fill="#171b45"/></svg>');
let query = '';

function clean(html) {
  const doc = parse(html);
  doc.querySelectorAll('script,style,object,embed,iframe').forEach(e => e.remove());
  doc.querySelectorAll('*').forEach(e => [...e.attributes].forEach(a => {
    if (a.name.startsWith('on') || /^\s*javascript:/i.test(a.value)) e.removeAttribute(a.name);
  }));
  return doc.body.innerHTML;
}

function list(items, page, base) {
  const total = Math.max(1, Math.ceil(items.length / PER_PAGE));
  page = Math.min(Math.max(page || 1, 1), total);
  const cards = items.slice((page - 1) * PER_PAGE, page * PER_PAGE).map((p, i) => `
    <div class="col ${i === 0 && page === 1 && base === 'page' ? 'col-12 lead' : ''}">
      <a class="card h-100 text-reset text-decoration-none" href="#post-${esc(p.id)}">
        <img class="thumb" src="${picture(p)}" alt="">
        <div class="card-body"><small class="text-body-secondary">${esc(p.category)}, ${esc(p.date)}</small>
        <h2 class="mt-1">${esc(p.title)}</h2><p class="mb-0 text-body-secondary">${esc(parse(p.content).body.textContent.slice(0, 100))}…</p></div>
      </a></div>`).join('');
  const nums = [...Array(total)].map((_, i) => `<li class="page-item ${i + 1 === page ? 'active' : ''}"><a class="page-link" href="#${base}-${i + 1}">${i + 1}</a></li>`).join('');
  if (!cards) return '<div class="alert alert-secondary">No articles found. Try another search.</div>';
  return `<div class="row row-cols-1 row-cols-md-2 row-cols-xl-3 g-3">${cards}</div>${total > 1 ? `<ul class="pagination flex-wrap justify-content-center mt-4">${nums}</ul>` : ''}`;
}

function render() {
  const [view, a, b] = (location.hash.slice(1) || 'home').split('-');
  const link = (href, text, on) => `<li class="col"><a href="${href}" ${on ? 'aria-current="page"' : ''}>${esc(text)}</a></li>`;
  $('nav').innerHTML = link('#home', 'Home', view === 'home' || view === 'page') +
    cats.map((c, i) => link('#cat-' + i, c, view === 'cat' && +a === i)).join('') + link('#contact', 'Contact', view === 'contact');
  const months = [...new Set(posts.map(p => p.date.slice(0, 7)))];
  const side = (t, body) => `<div class="card card-body mb-3"><h3 class="h5">${t}</h3>${body}</div>`;
  $('side').innerHTML =
    `<div class="card card-body profile text-center mb-3"><img class="mx-auto" src="${avatar}" alt="Profile picture"><h3 class="h5 mt-2">Your Name</h3><p class="mb-0 text-body-secondary">Business Central developer. I write about Dynamics 365 and the Power Platform.</p></div>` +
    side('Popular articles', `<ul class="list-unstyled mb-0">${posts.slice(6, 10).map(p => `<li class="py-2 border-bottom"><a class="mini" href="#post-${esc(p.id)}"><img src="${picture(p)}" alt="">${esc(p.title)}</a></li>`).join('')}</ul>`) +
    side('Recent posts', `<ul class="list-unstyled mb-0">${posts.slice(0, 5).map(p => `<li class="py-2 border-bottom"><a href="#post-${esc(p.id)}">${esc(p.title)}</a></li>`).join('')}</ul>`) +
    side('Archives', `<ul class="list-unstyled mb-0">${months.map(m => `<li class="py-1"><a href="#month-${m.replace('-', '')}">${m}</a> <small>(${posts.filter(p => p.date.startsWith(m)).length})</small></li>`).join('')}</ul>`);
  const post = view === 'post' && posts.find(p => p.id === a);
  let html;
  if (query) html = list(posts.filter(p => (p.title + p.content).toLowerCase().includes(query)), +a, 'page');
  else if (post) html = `<article class="card card-body"><img class="cover" src="${picture(post)}" alt=""><small class="text-body-secondary">${esc(post.date)}, ${esc(post.category)}</small><h1>${esc(post.title)}</h1>${clean(post.content)}<p><a href="#home">Back to all articles</a></p></article>`;
  else if (view === 'cat') html = list(posts.filter(p => p.category === cats[a]), +b, 'cat-' + a);
  else if (view === 'month') html = list(posts.filter(p => p.date.replace('-', '').startsWith(a)), +b, 'month-' + a);
  else if (view === 'contact') html = '<div class="card card-body"><h1>Contact</h1><p>Email: <a href="mailto:you@example.com">you@example.com</a></p></div>';
  else html = list(posts, +a, 'page');
  $('main').innerHTML = html;
}

$('search').oninput = e => { query = e.target.value.trim().toLowerCase(); history.replaceState(null, '', '#home'); render(); };
document.addEventListener('click', e => { if (e.target.closest('a[href^="#"]') && query) { query = ''; $('search').value = ''; } });
addEventListener('hashchange', () => { render(); scrollTo(0, 0); });
render();
