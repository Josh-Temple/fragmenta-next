// Build links from public controls only. Never forward arbitrary URL parameters.
const bar = document.querySelector('[data-public-link]');
const button = bar.querySelector('button');
const result = bar.querySelector('span');
const manual = bar.querySelector('textarea');
const search = location.pathname === '/find/';
const print = location.pathname === '/prints/';
const work = location.pathname.startsWith('/exhibition/');
const subject = search ? '検索語・絞り込み' : print || work ? '作品と編集値' : '図鑑ページのみ';
button.textContent = subject + (navigator.share ? 'を共有' : 'のURLをコピー');
button.hidden = false;
function publicURL() {
  const url = new URL(location.pathname, location.origin);
  if (search) {
    for (const field of [document.querySelector('input[name=q]'), ...['section','topic'].map(id => document.getElementById(id))]) {
      if (field?.value) url.searchParams.set(field.name || field.id, field.value);
    }
  }
  if (print || work) {
    const data = document.querySelector('[data-work-state]').dataset.workState;
    const [path, hash] = data.split('#');
    url.pathname = path;
    url.hash = hash;
  }
  return url.href;
}
function clear() {
  manual.hidden = true;
  result.textContent = '';
}
document.addEventListener('input', clear);
document.addEventListener('click', e => {
  if (!bar.contains(e.target)) clear();
});
button.onclick = async () => {
  clear();
  const url = publicURL();
  if (navigator.share) {
    try { await navigator.share({url}); return; }
    catch (e) { if (e.name === 'AbortError') return; }
    result.textContent = '共有できません。URLを選択してコピーしてください。';
  } else {
    try {
      await navigator.clipboard.writeText(url);
      result.textContent = 'URLをコピーしました。';
      return;
    } catch {
      result.textContent = 'URLを選択してコピーしてください。';
    }
  }
  manual.value = url;
  manual.hidden = false;
  manual.select();
};
