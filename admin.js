(() => {
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let token = '';
  try { token = sessionStorage.getItem('tp_admin') || ''; } catch (e) {}

  async function call(path, body) {
    const r = await fetch(path, {
      method: body ? 'POST' : 'GET',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
      body: body ? JSON.stringify(body) : undefined
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(j.error || 'Request failed'), { status: r.status });
    return j;
  }

  const row = (k, v) => v ? `<div><span class="muted">${k}</span> ${esc(v)}</div>` : '';
  function proCard(p) {
    const actions = p.status === 'pending'
      ? `<button class="btn primary" data-id="${p.id}" data-set='{"status":"approved"}'>Approve</button><button class="btn" data-id="${p.id}" data-set='{"status":"rejected"}'>Reject</button>`
      : [
        p.status === 'approved'
          ? `<button class="btn" data-id="${p.id}" data-set='{"status":"rejected"}'>Unlist</button>`
          : `<button class="btn" data-id="${p.id}" data-set='{"status":"approved"}'>Approve</button>`,
        `<button class="btn" data-id="${p.id}" data-set='{"verified":${p.verified ? 0 : 1}}'>${p.verified ? 'Remove Verified' : 'Mark Verified'}</button>`,
        `<button class="btn" data-id="${p.id}" data-set='{"today":${p.today ? 0 : 1}}'>Same-day: ${p.today ? 'on' : 'off'}</button>`,
        `<button class="btn" data-id="${p.id}" data-set='{"emergency":${p.emergency ? 0 : 1}}'>24/7: ${p.emergency ? 'on' : 'off'}</button>`
      ].join('');
    return `<article class="card">
      <h3>${esc(p.name)}</h3>
      <div class="tags"><span class="tag ${p.status === 'approved' ? 'ok' : ''}">${esc(p.status)}</span>${p.verified ? '<span class="tag ok">Verified</span>' : ''}<span class="tag">${esc(p.trade)}</span></div>
      <div class="adetail">${row('Owner', p.owner)}${row('Email', p.email)}${row('Phone', p.phone)}${row('License', p.license)}${row('Area', p.area)}${row('Rate', '$' + p.rate + '/' + p.unit)}${row('Years', p.years)}${row('About', p.blurb)}${row('Signed up', p.created_at)}</div>
      <div class="c-actions" style="grid-template-columns:repeat(auto-fit,minmax(120px,1fr))">${actions}</div>
    </article>`;
  }

  async function load() {
    const d = await call('/api/admin/data');
    $('#login').hidden = true; $('#panel').hidden = false; $('#out').hidden = false;
    const pending = d.pros.filter(p => p.status === 'pending');
    const rest = d.pros.filter(p => p.status !== 'pending');
    $('#sum').textContent = `${pending.length} waiting · ${d.pros.filter(p => p.status === 'approved').length} listed · ${d.requests.length} recent requests`;
    $('#pending').innerHTML = pending.length ? pending.map(proCard).join('') : '<p class="muted">Nobody is waiting.</p>';
    $('#pros').innerHTML = rest.length ? rest.map(proCard).join('') : '<p class="muted">No pros yet.</p>';
    $('#reqs').innerHTML = d.requests.length ? d.requests.map(r => `<tr>
      <td class="mono">${esc(r.created_at)}</td><td>${esc(r.kind)}</td><td>${esc(r.pro_name || r.trade)}</td>
      <td>${esc(r.name)}</td><td>${esc(r.contact)}</td><td>${esc(r.zip)}</td>
      <td style="min-width:220px">${esc(r.details)}${r.budget ? '<br><span class="muted">Budget: ' + esc(r.budget) + '</span>' : ''}${r.timing ? '<br><span class="muted">' + esc(r.timing) + '</span>' : ''}</td>
      <td>${r.emailed ? 'yes' : 'no'}</td></tr>`).join('') : '<tr><td colspan="8" class="muted">No requests yet.</td></tr>';
  }

  $('#login').addEventListener('submit', async e => {
    e.preventDefault();
    token = $('#tok').value.trim();
    try { await load(); try { sessionStorage.setItem('tp_admin', token); } catch (x) {} }
    catch (ex) { const b = $('#lerr'); b.textContent = ex.message; b.hidden = false; }
  });
  $('#out').addEventListener('click', () => { try { sessionStorage.removeItem('tp_admin'); } catch (e) {} location.reload(); });
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-set]');
    if (!b) return;
    b.disabled = true;
    try { await call('/api/admin/pros/' + b.dataset.id, JSON.parse(b.dataset.set)); await load(); }
    catch (ex) { alert(ex.message); b.disabled = false; }
  });
  if (token) load().catch(() => {});
})();
