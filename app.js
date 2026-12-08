/* Clube do Livro — app (Supabase) */
'use strict';
{
const SUPABASE_URL = 'https://lhghldrthlvzsppxbkjx.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxoZ2hsZHJ0aGx2enNwcHhia2p4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY2NjkwOTEsImV4cCI6MjExMjI0NTA5MX0.5MPn1Ji0FrPDpuvxbOLgJq_7LYmi4h4oI1DYQ4na4dg';
const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

/* ---------- helpers ---------- */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim().replace(/^(o|a|os|as|um|uma|the|el|la|los|las) /, '');
function lev(a, b) { let p = Array.from({length: b.length + 1}, (_, i) => i); for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c } return p[b.length] }
const sim = (a, b) => !a || !b ? 0 : a === b ? 1 : 1 - lev(a, b) / Math.max(a.length, b.length);
function same(g, k, ak) {
  if (g.ak && ak && sim(g.ak, ak) < .6 && !g.ak.includes(ak) && !ak.includes(g.ak)) return false;
  if (sim(g.key, k) >= .85) return true;
  const [s, l] = g.key.length < k.length ? [g.key, k] : [k, g.key];
  return s.length >= 5 && (l.startsWith(s + ' ') || l.endsWith(' ' + s));
}
const hash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0 };
const PAL = [['#5f7d6e','#fff'],['#f5d000','#151515'],['#ebe8e2','#22252c'],['#8e1f2a','#f6eadc'],['#1d2b4f','#e9ddcf'],['#e3aaa4','#2b1414'],['#2f6f73','#fff'],['#151515','#f2f2f2'],['#c9d6e8','#13233f'],['#e2553a','#fff'],['#6b4e9b','#fff'],['#d9cbb0','#3a2a12']];
const AVC = ['#b71027','#e2553a','#16a36a','#6b4e9b','#d97706','#0e7490','#be185d','#4d7c0f'];
const PH = [{id:'ind', n:'Indicações', e:'fim_ind', d:'dur_ind'}, {id:'v1', n:'1ª votação', e:'fim_v1', d:'dur_v1'}, {id:'v2', n:'Votação final', e:'fim_v2', d:'dur_v2'}, {id:'fim', n:'Livro da vez'}];
const HASH = {ind:'indicacoes', v1:'votacao', v2:'final', fim:'resultado', hist:'historico', mem:'membros', perfil:'perfil', adm:'organizacao'};
const ICON = {
  ind:'<path d="M12 5v14M5 12h14"/>',
  v1:'<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9"/>',
  v2:'<path d="M12 2l3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21l1.4-7L2 9.3l7-.8z"/>',
  fim:'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
  hist:'<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/>',
  perfil:'<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2zM22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/>',
  mem:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5"/>',
  adm:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>'
};
const LS = {get(k){try{return localStorage.getItem(k)}catch(e){return null}}, set(k, v){try{v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v)}catch(e){}}};
const ms = x => x ? Date.parse(x) : null;
const fmt = x => new Date(x).toLocaleString('pt-BR', {weekday:'short', day:'numeric', month:'short', hour:'2-digit', minute:'2-digit'});
const fmtD = x => new Date(x).toLocaleDateString('pt-BR', {day:'numeric', month:'short', year:'numeric'});
function dur(d) { if (d <= 0) return ''; const m = Math.round(d / 6e4), h = Math.floor(m / 60), dd = Math.floor(h / 24);
  return dd >= 2 ? dd + ' dias' : h >= 1 ? h + 'h' + (m % 60 ? ' ' + (m % 60) + 'min' : '') : Math.max(1, m) + ' min' }
const toLocalInput = x => { if (!x) return ''; const d = new Date(x), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}` };
const fromLocalInput = v => v ? new Date(v).toISOString() : null;
const safeUrl = u => typeof u === 'string' && /^https:\/\//.test(u) && u.length <= 500 ? u : null;

/* ---------- state ---------- */
const S = {me:null, email:'', profile:null, clubs:[], cid:null, club:null, members:[], names:{}, ind:[], rem:[], leit:[], myV:{1:[], 2:[]}, voters:{1:[], 2:[]}, res:{1:{}, 2:{}},
  view:null, sel:null, q:'', fI:'all', busy:false, chan:null, tab:'in', pick:null, lastPh:null, x:null, loadSeq:0};

function toast(m) { const t = $('#toast'); t.textContent = m; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => t.hidden = true, 4200) }
function errMsg(e) {
  const m = e?.message || String(e || '');
  if (/row-level security/i.test(m)) return 'Não deu: essa fase pode ter fechado ou você não tem permissão.';
  if (/Invalid login credentials/i.test(m)) return 'E-mail ou senha incorretos.';
  if (/Email not confirmed/i.test(m)) return 'Sua conta foi criada antes da mudança. Peça para quem cuida do site liberar seu e-mail.';
  if (/sending.*email|email rate limit/i.test(m)) return 'O cadastro está temporariamente bloqueado pelo envio de e-mails. Tente de novo em alguns minutos.';
  if (/already registered|already been registered/i.test(m)) return 'Esse e-mail já tem conta. Use “Entrar”.';
  if (/Password should be at least/i.test(m)) return 'A senha precisa ter pelo menos 6 caracteres.';
  if (/rate limit|too many|security purposes/i.test(m)) return 'Muitas tentativas seguidas. Espere alguns minutos e tente de novo.';
  if (/duplicate key/i.test(m)) return 'Isso já estava registrado.';
  if (/Failed to fetch|NetworkError|Load failed/i.test(m)) return 'Sem conexão com o servidor. Confira sua internet.';
  if (/check constraint/i.test(m)) return 'Algum campo está grande demais ou inválido.';
  return m || 'Algo deu errado.';
}
const nm = id => id === S.me ? 'você' : (S.names[id] || 'Alguém');
const names = ids => { const a = ids.map(nm); return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' e ' + a.at(-1) };
const initial = n => (String(n || '?').trim().charAt(0) || '?').toUpperCase();
const avatar = id => `<span class="av" style="background:${AVC[hash(id) % AVC.length]}">${esc(initial(S.names[id] || (id === S.me ? S.profile?.nome : '')))}</span>`;
const myName = () => S.profile?.nome || S.email.split('@')[0] || 'Você';
function show(scr) { $('#boot').hidden = true; ['auth', 'clubs', 'app'].forEach(s => $('#scr-' + s).hidden = s !== scr); $$('[data-myname]').forEach(e => e.textContent = myName()); $$('[data-av]').forEach(e => { e.textContent = initial(myName()); e.style.background = AVC[hash(S.me || 'x') % AVC.length] }) }

function cover(t, a, key, capa) {
  const h = hash(key || norm(t)), [bg, fg] = PAL[h % PAL.length], u = safeUrl(capa);
  return `<div class="cov s${(h >> 5) & 3}${u ? ' img' : ''}" style="--cb:${bg};--cf:${fg}">${u ? `<img src="${esc(u)}" alt="" loading="lazy" referrerpolicy="no-referrer" data-fallback>` : ''}<span class="ct">${esc(t)}</span><span class="ca">${esc(a)}</span></div>`;
}
document.addEventListener('error', e => { const i = e.target; if (i.tagName === 'IMG' && i.hasAttribute('data-fallback')) { i.parentNode?.classList.remove('img'); i.remove() } }, true);
document.addEventListener('load', e => { const i = e.target; if (i.tagName === 'IMG' && i.hasAttribute('data-fallback') && i.naturalWidth < 20) { i.parentNode?.classList.remove('img'); i.remove() } }, true);

/* ============ TEMA ============ */
const MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
const SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
function applyTheme(t) {
  const dark = t === 'dark'; if (dark) document.documentElement.dataset.theme = 'dark'; else delete document.documentElement.dataset.theme;
  $$('.tm').forEach(b => { b.innerHTML = dark ? SUN : MOON; b.title = dark ? 'Modo claro' : 'Modo escuro' });
  $$('[data-tmlabel]').forEach(b => b.textContent = dark ? 'Modo claro' : 'Modo escuro');
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = dark ? '#1c0e11' : '#f9d9d9';
}
applyTheme(LS.get('clube:tema') === 'dark' ? 'dark' : 'light');

/* ============ AUTH ============ */
function setTab(t) { S.tab = t; $$('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === t));
  $('#wNome').hidden = t !== 'up'; $('#uNome').required = t === 'up'; $('#bAuth').textContent = t === 'up' ? 'Criar conta' : 'Entrar';
  $('#uPass').autocomplete = t === 'up' ? 'new-password' : 'current-password'; $('#bForgot').hidden = t === 'up'; authMsg('') }
function authMsg(m, ok) { const e = $('#authMsg'); e.textContent = m; e.hidden = !m; e.classList.toggle('ok', !!ok) }
function showAuth() {
  const inv = LS.get('clube:convite'); $('#authInvite').hidden = !inv;
  if (inv) $('#authInvite').textContent = `Você foi convidado para um clube (código ${inv}). Crie sua conta ou entre para participar.`;
  if (inv && S.tab === 'in') setTab('up');
  $('#fan').innerHTML = [['Torto Arado','Itamar Vieira Junior',-12,24],['Cem Anos de Solidão','Gabriel García Márquez',-5,8],['A Hora da Estrela','Clarice Lispector',3,0],['Dom Casmurro','Machado de Assis',9,10],['Duna','Frank Herbert',15,26]]
    .map(([t, a, r, y], i) => cover(t, a, t).replace('style="', `style="--i:${i};--r:${r}deg;--y:${y}px;`)).join('');
  show('auth');
}
$$('.tabs button').forEach(b => b.addEventListener('click', () => setTab(b.dataset.tab)));
$('#fAuth').addEventListener('submit', async e => {
  e.preventDefault(); const email = $('#uEmail').value.trim(), pass = $('#uPass').value, b = $('#bAuth'); b.disabled = true; authMsg('');
  try {
    if (S.tab === 'up') {
      const nome = $('#uNome').value.trim().slice(0, 60);
      const {data, error} = await sb.auth.signUp({email, password: pass, options: {data: {nome}, emailRedirectTo: location.origin + location.pathname}});
      if (error) throw error;
      if (data.user && Array.isArray(data.user.identities) && !data.user.identities.length) throw new Error('already registered');
      if (!data.session) { const r = await sb.auth.signInWithPassword({email, password: pass}); if (r.error) throw r.error }
    } else {
      const {error} = await sb.auth.signInWithPassword({email, password: pass}); if (error) throw error;
    }
  } catch (err) { authMsg(errMsg(err)) } finally { b.disabled = false }
});
$('#bForgot').addEventListener('click', async () => {
  const email = $('#uEmail').value.trim(); if (!email) { authMsg('Digite seu e-mail acima e clique de novo em “Esqueci minha senha”.'); $('#uEmail').focus(); return }
  const {error} = await sb.auth.resetPasswordForEmail(email, {redirectTo: location.origin + location.pathname});
  authMsg(error ? errMsg(error) : 'Se esse e-mail tiver conta, enviamos um link para criar uma senha nova.', !error);
});
$('#fRecover').addEventListener('submit', async e => {
  e.preventDefault(); const {error} = await sb.auth.updateUser({password: $('#uNewPass').value});
  const m = $('#recMsg'); m.hidden = false; m.classList.toggle('ok', !error); m.textContent = error ? errMsg(error) : 'Senha atualizada! Entrando…';
  if (!error) setTimeout(() => { $('#fRecover').hidden = true; $('#fAuth').hidden = false; $$('.tabs').forEach(t => t.hidden = false); const s = S.pendingSession; S.me = null; onSession(s) }, 900);
});
function showRecovery(session) { S.pendingSession = session; showAuth(); $('#fAuth').hidden = true; $$('.tabs').forEach(t => t.hidden = true); $('#fRecover').hidden = false; $('#uNewPass').focus() }

async function onSession(s) {
  const id = s?.user?.id || null;
  if (id && id === S.me) return;
  S.me = id; S.email = s?.user?.email || '';
  if (!id) { teardown(); S.clubs = []; S.club = null; S.cid = null; return showAuth() }
  await loadProfile(); await loadClubs();
  const inv = LS.get('clube:convite');
  if (inv) { LS.set('clube:convite', null);
    const {data, error} = await sb.rpc('entrar_no_clube', {p_codigo: inv});
    if (error) toast(errMsg(error) + ' (código ' + inv + ')'); else { await loadClubs(); return openClub(data, 'Você entrou no clube!') } }
  const last = LS.get('clube:atual');
  if (last && S.clubs.some(c => c.id === last)) return openClub(last);
  if (S.clubs.length === 1) return openClub(S.clubs[0].id);
  showClubs();
}
async function loadProfile() {
  const {data} = await sb.from('profiles').select('id,nome').eq('id', S.me).maybeSingle();
  S.profile = data || {id: S.me, nome: ''};
  if (!S.profile.nome) S.profile.nome = S.email.split('@')[0];
  S.names[S.me] = S.profile.nome;
}
async function logout() { teardown(); LS.set('clube:atual', null); await sb.auth.signOut(); S.me = null; setTab('in'); showAuth() }

/* ============ CLUBS ============ */
async function loadClubs() {
  const {data, error} = await sb.from('club_members').select('papel,clubs(*)').eq('user_id', S.me);
  if (error) { toast(errMsg(error)); S.clubs = []; return }
  S.clubs = (data || []).filter(r => r.clubs).map(r => ({...r.clubs, papel: r.papel})).sort((a, b) => a.nome.localeCompare(b.nome));
}
function showClubs() {
  teardown(); S.cid = null; S.club = null;
  $('#clubsTitle').textContent = S.clubs.length ? 'Seus clubes' : 'Bem-vindo, ' + myName().split(' ')[0] + '!';
  $('#clubsSub').textContent = S.clubs.length ? 'Escolha um clube, crie um novo ou entre com o código que te mandaram.' : 'Crie um clube para o seu grupo ou entre com o código que te mandaram.';
  $('#clubList').innerHTML = S.clubs.map(c => `<button class="cc" data-club="${esc(c.id)}">${cover(c.nome, '', c.id)}<span><b>${esc(c.nome)}</b><small>Ciclo ${esc(c.ciclo)} · ${c.papel === 'admin' ? 'você organiza' : 'membro'}<br>Código ${esc(c.codigo)}</small></span></button>`).join('');
  $('#clubList').hidden = !S.clubs.length;
  show('clubs');
}
$('#fCreate').addEventListener('submit', async e => {
  e.preventDefault(); const b = e.submitter; if (b) b.disabled = true;
  const {data, error} = await sb.rpc('criar_clube', {p_nome: $('#cNome').value.trim()});
  if (b) b.disabled = false;
  if (error) return toast(errMsg(error));
  $('#cNome').value = ''; await loadClubs(); openClub(data.id, 'Clube criado! Mande o código ' + data.codigo + ' para o pessoal.', 'mem');
});
$('#fJoin').addEventListener('submit', async e => {
  e.preventDefault(); const b = e.submitter; if (b) b.disabled = true;
  const {data, error} = await sb.rpc('entrar_no_clube', {p_codigo: $('#cCode').value});
  if (b) b.disabled = false;
  if (error) return toast(errMsg(error));
  $('#cCode').value = ''; await loadClubs(); openClub(data, 'Você entrou no clube!');
});

async function openClub(id, msg, view) {
  S.cid = id; S.prof = null; S.lidos = null; LS.set('clube:atual', id); S.view = view || fromHash() || null; S.sel = null; S.q = ''; $('#q').value = ''; S.lastPh = null;
  $('#boot').hidden = false; $('#scr-clubs').hidden = true;
  const ok = await loadClub(); if (!ok) return;
  subscribe(); show('app'); render(); if (msg) toast(msg);
}
async function loadClub() {
  const id = S.cid, seq = ++S.loadSeq; if (!id) return false;
  const {data: club, error} = await sb.from('clubs').select('*').eq('id', id).maybeSingle();
  if (seq !== S.loadSeq) return false;
  if (error) { toast(errMsg(error)); if (!S.club) showClubs(); return false }
  if (!club) { toast('Você não faz mais parte desse clube.'); LS.set('clube:atual', null); await loadClubs(); showClubs(); return false }
  const c = club.ciclo;
  const q = await Promise.all([
    sb.from('club_members').select('user_id,papel,entrou_em').eq('club_id', id).order('entrou_em'),
    sb.from('indicacoes').select('*').eq('club_id', id).eq('ciclo', c).order('created_at').order('id'),
    sb.from('removidos').select('livro_key').eq('club_id', id).eq('ciclo', c),
    sb.from('leituras').select('*').eq('club_id', id).order('ciclo', {ascending: false}),
    sb.from('votos').select('rodada,escolhas').eq('club_id', id).eq('ciclo', c),
    sb.rpc('votantes', {p_club: id, p_ciclo: c, p_rodada: 1}),
    sb.rpc('votantes', {p_club: id, p_ciclo: c, p_rodada: 2}),
    sb.rpc('resultado', {p_club: id, p_ciclo: c, p_rodada: 1}),
    sb.rpc('resultado', {p_club: id, p_ciclo: c, p_rodada: 2})]);
  if (seq !== S.loadSeq) return false;
  const bad = q.find(r => r.error); if (bad) toast(errMsg(bad.error));
  S.club = club; S.members = q[0].data || []; S.ind = q[1].data || []; S.rem = (q[2].data || []).map(r => r.livro_key); S.leit = q[3].data || [];
  const mv = q[4].data || []; S.myV = {1: mv.find(v => v.rodada === 1)?.escolhas || [], 2: mv.find(v => v.rodada === 2)?.escolhas || []};
  S.voters = {1: q[5].data || [], 2: q[6].data || []};
  S.res = {1: Object.fromEntries((q[7].data || []).map(r => [r.livro_key, +r.votos])), 2: Object.fromEntries((q[8].data || []).map(r => [r.livro_key, +r.votos]))};
  const ids = [...new Set([...S.members.map(m => m.user_id), ...S.ind.map(i => i.user_id), ...S.leit.flatMap(l => l.indicado_por || [])])].filter(i => !(i in S.names));
  if (ids.length) { const {data: ps} = await sb.from('profiles').select('id,nome').in('id', ids); (ps || []).forEach(p => S.names[p.id] = p.nome); }
  loadReadCounts();
  return true;
}
let reloadT;
const scheduleReload = () => { clearTimeout(reloadT); reloadT = setTimeout(async () => { if (S.cid && await loadClub()) render() }, 350) };
function subscribe() {
  teardown(); const id = S.cid, f = 'club_id=eq.' + id;
  S.chan = sb.channel('clube-' + id)
    .on('postgres_changes', {event: '*', schema: 'public', table: 'indicacoes', filter: f}, scheduleReload)
    .on('postgres_changes', {event: '*', schema: 'public', table: 'club_members', filter: f}, scheduleReload)
    .on('postgres_changes', {event: '*', schema: 'public', table: 'removidos', filter: f}, scheduleReload)
    .on('postgres_changes', {event: '*', schema: 'public', table: 'leituras', filter: f}, scheduleReload)
    .on('postgres_changes', {event: '*', schema: 'public', table: 'clubs', filter: 'id=eq.' + id}, scheduleReload)
    .subscribe();
}
function teardown() { if (S.chan) { sb.removeChannel(S.chan); S.chan = null } }
setInterval(() => { if (!S.cid || $('#scr-app').hidden) return; const ph = phase(); if (ph !== S.lastPh || ph === 'v1' || ph === 'v2') scheduleReload(); else rStage() }, 20000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && S.cid) scheduleReload() });

/* ============ CLUB LOGIC ============ */
const MI = () => S.club?.max_ind || 3, MV = () => S.club?.max_v1 || 3, NF = () => S.club?.n_final || 3;
const livros = n => n + (n === 1 ? ' livro' : ' livros');
const isAdm = () => S.members.some(m => m.user_id === S.me && m.papel === 'admin');
function phase() { const k = S.club; if (!k) return 'ind'; const n = Date.now();
  if (S.leit.some(l => l.ciclo === k.ciclo)) return 'fim';
  if (!k.fim_ind || n < ms(k.fim_ind)) return 'ind';
  if (!k.fim_v1 || n < ms(k.fim_v1)) return 'v1';
  if (!k.fim_v2 || n < ms(k.fim_v2)) return 'v2';
  return 'fim' }
function cands() { const rem = new Set(S.rem), G = [];
  S.ind.forEach(b => { const k = norm(b.titulo), ak = norm(b.autor); if (!k) return;
    let g = G.find(g => same(g, k, ak));
    if (!g) { g = {key: k, titulo: b.titulo, autor: b.autor || '', ak, capa: null, paginas: null, por: [], notas: [], ids: []}; G.push(g) }
    if (!g.autor && b.autor) { g.autor = b.autor; g.ak = ak }
    if (!g.capa && safeUrl(b.capa)) g.capa = b.capa;
    if (!g.paginas && b.paginas) g.paginas = b.paginas;
    if (!g.por.includes(b.user_id)) g.por.push(b.user_id);
    g.ids.push(b);
    if (b.porque) g.notas.push({uid: b.user_id, t: b.porque});
  });
  return G.filter(g => !rem.has(g.key)) }
function finals(L) { const m = S.res[1]; const r = [...L].sort((a, b) => (m[b.key] || 0) - (m[a.key] || 0) || a.titulo.localeCompare(b.titulo));
  const n = NF(), th = r[n - 1] ? (m[r[n - 1].key] || 0) : 0; return r.filter((g, i) => i < n || (th > 0 && (m[g.key] || 0) === th)) }
const v2c = k => S.res[2][k] || 0, v1c = k => S.res[1][k] || 0;
const mine = () => S.ind.filter(b => b.user_id === S.me);
function leaders() { const {F} = S.x; const mx = Math.max(0, ...F.map(g => v2c(g.key))); return F.filter(g => v2c(g.key) === mx) }
const match = g => !S.q || norm(g.titulo + ' ' + g.autor).includes(norm(S.q));

/* ============ RENDER ============ */
function render() {
  if (!S.club) return;
  const ph = phase(), L = cands(), F = finals(L); S.x = {ph, L, F};
  if (S.lastPh && S.lastPh !== ph) toast('Nova fase: ' + PH.find(p => p.id === ph).n);
  S.lastPh = ph;
  if (!S.view || (S.view === 'adm' && !isAdm())) S.view = ph;
  if (S.view === 'perfil' && !S.prof) openProfile(S.me, true);
  rSideNav(); rTabs(); rStage(); rInd(); rV1(); rV2(); rFim(); rHist(); rMem(); rPerfil(); rAdm(); rSide();
  $$('.view').forEach(v => v.hidden = v.id !== 'view-' + S.view);
  try { const h = '#' + HASH[S.view]; if (location.hash !== h) history.replaceState(null, '', h) } catch (e) {}
}
function rSideNav() { const k = S.club, ph = S.x.ph, it = [['ind','Indicações'],['v1','1ª votação'],['v2','Final'],['fim','Livro da vez'],['hist','Já lemos'],['mem','Membros'],['perfil','Livros que li']]; if (isAdm()) it.push(['adm','Organização']);
  $('#clubName').textContent = k.nome; document.title = k.nome + ' · Clube do Livro';
  $('#cCodeShow').textContent = k.codigo;
  $('#waLink').href = 'https://wa.me/?text=' + encodeURIComponent(`Bora pro clube do livro "${k.nome}"? Entra por aqui: ${inviteUrl()} (ou use o código ${k.codigo})`);
  $('#navItems').innerHTML = it.map(([v, n], j) => `${j === 4 ? '<div class="nsep"></div>' : ''}<button class="nb${S.view === v ? ' on' : ''}" data-v="${v}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON[v]}</svg>${n}${v === ph ? '<span class="dot">agora</span>' : ''}</button>`).join('');
  const nav = $('.nav'), on = $('.nb.on');
  if (on && nav.scrollWidth > nav.clientWidth) nav.scrollLeft = on.offsetLeft - nav.clientWidth / 2 + on.offsetWidth / 2;
}
const TABI = {
  clube: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M8 7h8M8 11h5"/>',
  hist: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/>',
  mem: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5"/>',
  perfil: '<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2zM22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/>',
  mais: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>'};
function rTabs() { const ph = S.x.ph, v = S.view, k = S.club;
  const cur = ['ind', 'v1', 'v2', 'fim'].includes(v) ? 'clube' : v === 'perfil' && S.prof === S.me ? 'perfil' : v === 'adm' ? 'mais' : v;
  const todo = (ph === 'ind' && !mine().length) || (ph === 'v1' && !S.myV[1].length) || (ph === 'v2' && !S.myV[2].length);
  const it = [['clube', 'Clube', `data-go="${ph}"`], ['hist', 'Já lemos', 'data-go="hist"'], ['mem', 'Membros', 'data-go="mem"'], ['perfil', 'Meus livros', 'data-go="perfil"'], ['mais', 'Mais', 'data-act="more"']];
  $('#tabbar').innerHTML = it.map(([id, n, a]) => `<button ${a} class="${cur === id ? 'on' : ''}" ${cur === id ? 'aria-current="page"' : ''}><span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${TABI[id]}</svg>${id === 'clube' && todo ? '<i class="tdot"></i>' : ''}</span>${n}</button>`).join('');
  const pt = [['ind', 'Indicações'], ['v1', '1ª votação'], ['v2', 'Final'], ['fim', 'Resultado']];
  $('#ptabs').hidden = cur !== 'clube';
  $('#ptabs').innerHTML = pt.map(([id, n]) => `<button data-go="${id}" role="tab" aria-selected="${v === id}" class="${v === id ? 'on' : ''}">${n}${id === ph ? ' <i>agora</i>' : ''}</button>`).join('');
  const on = $('#ptabs .on'); if (on && !$('#ptabs').hidden) { const p = $('#ptabs'); p.scrollLeft = on.offsetLeft - p.clientWidth / 2 + on.offsetWidth / 2 }
  $('#scr-app').dataset.tab = cur;
  $('#mClub').textContent = k.nome; $('#moreClub').textContent = k.nome; $('#moreCode').textContent = k.codigo;
  $('#moreAdm').hidden = !isAdm(); $('#moreWa').href = $('#waLink').href;
}
const inviteUrl = () => location.origin + location.pathname + '?c=' + encodeURIComponent(S.club.codigo);
function rStage() { const k = S.club, ph = phase(), i = PH.findIndex(p => p.id === ph), won = S.leit.find(l => l.ciclo === k.ciclo);
  const end = PH[i].e && k[PH[i].e], left = end ? ms(end) - Date.now() : 0;
  $('#stTitle').textContent = {ind: 'Indicações abertas', v1: '1ª votação aberta', v2: 'Votação final aberta', fim: won ? 'Temos o livro da vez!' : 'Votação encerrada'}[ph];
  $('#stSub').textContent = {ind: `Cada pessoa indica até ${livros(MI())}. Livros repetidos se juntam sozinhos.`, v1: `Escolha ${MV() === 1 ? 'o livro' : 'os ' + MV() + ' livros'} que você mais quer ler. Os ${NF()} mais votados vão para a final.`, v2: 'Os mais votados da 1ª rodada disputam. Cada pessoa vota em 1.', fim: won ? `“${won.titulo}” é a leitura do ciclo ${k.ciclo}. Boa leitura!` : 'Quem organiza confirma o vencedor.'}[ph];
  $('#clock').hidden = !(left > 0); $('#clockN').textContent = dur(left); $('#clockL').textContent = 'para fechar';
  $('#steps').innerHTML = PH.map((p, j) => { const done = j < i || (ph === 'fim' && won && j === i);
    return `<li class="${done ? 'done' : j === i ? 'now' : ''}"><i>${done ? '✓' : j + 1}</i><span><b>${p.n}</b><small>${p.e ? (k[p.e] ? (j < i ? 'fechou ' : 'até ') + esc(fmt(k[p.e])) : 'sem prazo') : (won ? esc(won.titulo) : 'a definir')}</small></span></li>` }).join('');
  const mt = k.encontro && ms(k.encontro) > Date.now() - 6 * 36e5;
  $('#meet').hidden = !mt; if (mt) $('#meet').innerHTML = `<b>Próximo encontro:</b> ${esc(fmt(k.encontro))}${k.encontro_local ? ' · ' + esc(k.encontro_local) : ''}`;
}
function bkCard(g, extra = '') { const n = g.por.length;
  return `<button class="bk${S.sel === g.key ? ' cur' : ''}" data-k="${esc(g.key)}">${n > 1 ? `<span class="badge rep">${n}× indicado</span>` : ''}${cover(g.titulo, g.autor, g.key, g.capa)}<b>${esc(g.titulo)}</b><small>${esc(g.autor || 'Autor não informado')}</small>${extra}</button>` }
function rInd() { const {ph, L} = S.x, m = mine(), open = ph === 'ind';
  $('#mineN').textContent = m.length + ' de ' + MI();
  // até 6 espaços vazios aparecem; com limites grandes mostra só o próximo espaço
  const nSlots = MI() <= 6 ? Math.max(MI(), m.length) : Math.min(MI(), m.length + 1);
  $('#slots').innerHTML = Array.from({length: nSlots}, (_, i) => i).map(i => m[i] ? `<div class="slotw">${open ? `<button class="rm" data-rm="${esc(m[i].id)}" aria-label="Tirar ${esc(m[i].titulo)}">×</button>` : ''}${cover(m[i].titulo, m[i].autor, norm(m[i].titulo), m[i].capa)}</div>` : `<div class="slot">${open ? 'Indicação ' + (i + 1) : '—'}</div>`).join('');
  const full = m.length >= MI(), dis = !open || full;
  ['#iT', '#iA', '#iP', '#bAdd'].forEach(s => $(s).disabled = dis);
  $('#bAdd').textContent = !open ? 'Indicações fechadas' : full ? 'Você já indicou ' + livros(MI()) : 'Indicar livro';
  const ppl = new Set(S.ind.map(b => b.user_id)).size, extra = S.ind.length - L.length - S.rem.length;
  $('#allInfo').textContent = L.length ? `${L.length} livro${L.length > 1 ? 's' : ''} de ${ppl} pessoa${ppl > 1 ? 's' : ''}` + (extra > 0 ? ` · ${extra} repetição${extra > 1 ? 'ões juntadas' : ' juntada'} automaticamente` : '') : '';
  $$('#fChips .chip').forEach(c => c.classList.toggle('on', c.dataset.f === S.fI));
  let V = L.filter(match); if (S.fI === 'rep') V = V.filter(g => g.por.length > 1); if (S.fI === 'mine') V = V.filter(g => g.por.includes(S.me));
  $('#gInd').innerHTML = V.length ? V.map(g => bkCard(g, `<span class="by">por ${esc(names(g.por))}</span>`)).join('') : `<div class="empty" style="grid-column:1/-1">${L.length ? 'Nada encontrado com esse filtro.' : open ? 'Ninguém indicou ainda. Seja a primeira pessoa!' : 'Ninguém indicou livros neste ciclo.'}</div>`;
  dupCheck();
}
function voteCard(g, on, label, dis, cnt, cls = '') { return `<div class="vote${on ? ' on' : ''} ${cls}">${bkCard(g, cnt != null ? `<span class="cnt">${cnt} voto${cnt === 1 ? '' : 's'}</span>` : '')}<button class="vb${on ? ' on' : ''}" data-vk="${esc(g.key)}" ${dis ? 'disabled' : ''}>${label}</button></div>` }
function rV1() { const {ph, L, F} = S.x, c = S.myV[1], open = ph === 'v1', after = ph === 'v2' || ph === 'fim', fk = new Set(F.map(g => g.key)), nv = S.voters[1].length;
  $('#v1T').textContent = 'Escolha até ' + livros(MV());
  $('#v1N').textContent = after ? nv + ' votaram' : c.length + ' de ' + MV() + ' escolhidos';
  $('#v1Note').textContent = ph === 'ind' ? 'A votação abre quando as indicações fecharem. Por enquanto dá para ver a lista.'
    : open ? `Toque em “Escolher” em até ${livros(MV())}. Seu voto é salvo na hora e dá para trocar até o prazo. ${nv} de ${S.members.length} já votaram; a contagem só aparece quando a votação fechar.`
    : `Votação encerrada com ${nv} voto${nv === 1 ? '' : 's'}. Os destacados foram para a final${F.length > NF() ? ` (empate no ${NF()}º lugar: todos entraram)` : ''}.`;
  let V = L.filter(match); if (after) V = [...V].sort((a, b) => v1c(b.key) - v1c(a.key));
  $('#gV1').innerHTML = V.length ? V.map(g => { const on = c.includes(g.key);
    return after ? voteCard(g, fk.has(g.key), fk.has(g.key) ? 'Finalista' : 'Fora da final', true, v1c(g.key), fk.has(g.key) ? '' : 'out')
      : voteCard(g, on, on ? 'Escolhido ✓' : 'Escolher', !open, null) }).join('') : '<div class="empty" style="grid-column:1/-1">Ainda não há livros indicados.</div>';
}
function rV2() { const {ph, F} = S.x, c = S.myV[2][0], open = ph === 'v2', nv = S.voters[2].length;
  $('#v2N').textContent = open || ph === 'fim' ? F.length + ' finalistas' : '';
  if (ph === 'ind' || ph === 'v1') { $('#v2Note').textContent = `Os ${NF()} mais votados da 1ª votação aparecem aqui quando ela fechar. Se houver empate no ${NF()}º lugar, todos os empatados entram.`; $('#gV2').innerHTML = '<div class="empty" style="grid-column:1/-1">Aguardando a 1ª votação.</div>'; return }
  $('#v2Note').textContent = open ? `Escolha 1 livro. Dá para trocar até o prazo. ${nv} de ${S.members.length} já votaram.` : `Votação final encerrada com ${nv} voto${nv === 1 ? '' : 's'}.`;
  $('#gV2').innerHTML = F.filter(match).map(g => voteCard(g, c === g.key, c === g.key ? 'Seu voto ✓' : 'Votar neste', !open, ph === 'fim' ? v2c(g.key) : null)).join('') || '<div class="empty" style="grid-column:1/-1">Nenhum finalista.</div>';
}
let confettiFor = null;
function rFim() { const {ph, F} = S.x, k = S.club, won = S.leit.find(l => l.ciclo === k.ciclo);
  if (ph !== 'fim') { $('#fim').innerHTML = `<div class="ch"><h2>Livro da vez</h2></div><div class="empty">O resultado aparece aqui quando a votação final fechar.${S.leit.length ? ' Enquanto isso, veja em “Já lemos” os livros anteriores.' : ''}</div>`; return }
  const ld = leaders(), w = won || (ld.length === 1 ? ld[0] : null);
  const bars = [...F].sort((a, b) => v2c(b.key) - v2c(a.key)), mx = Math.max(1, ...F.map(g => v2c(g.key)));
  const wkey = w ? (w.livro_key || w.key) : null, wpor = w ? (w.indicado_por || w.por || []) : [];
  $('#fim').innerHTML = `<div class="conf" id="conf"></div><div class="win">${w ? cover(w.titulo, w.autor || '', wkey, w.capa) : '<div class="slot">Empate</div>'}<div>
    <span class="k">${won ? 'O livro da vez é' : w ? 'Mais votado (falta quem organiza confirmar)' : 'Empate entre ' + ld.length + ' livros'}</span>
    <h3>${w ? esc(w.titulo) : 'Quem organiza decide'}</h3>${w ? `<p class="mut" style="margin:0">${esc(w.autor || '')}${wpor.length ? ' · indicado por ' + esc(names(wpor)) : ''}</p>` : '<p class="mut" style="margin:0">Na aba Organização dá para escolher ou sortear entre os empatados.</p>'}
    ${k.encontro ? `<p class="meet"><b>Encontro:</b> ${esc(fmt(k.encontro))}${k.encontro_local ? ' · ' + esc(k.encontro_local) : ''}</p>` : ''}
    <h3 style="font-size:15px;margin-top:22px">Votação final</h3><div class="bars">${bars.map(g => `<div class="bar${wkey === g.key ? ' lead' : ''}"><div><span style="width:${v2c(g.key) / mx * 100}%"></span><em>${esc(g.titulo)}</em></div><b>${v2c(g.key)}</b></div>`).join('') || '<p class="mut">Sem votos na final.</p>'}</div>
    <p class="mut small">${S.voters[2].length} voto${S.voters[2].length === 1 ? '' : 's'} na final · ${S.voters[1].length} na 1ª votação</p></div></div>`;
  if (won && S.view === 'fim' && confettiFor !== won.id) { confettiFor = won.id;
    $('#conf').innerHTML = Array.from({length: 36}, (_, i) => `<i style="left:${(i * 29) % 100}%;background:${AVC[i % AVC.length]};animation-delay:${(i % 9) * .12}s"></i>`).join('') }
}
function rHist() { const h = S.leit; $('#histN').textContent = h.length + (h.length === 1 ? ' livro' : ' livros');
  $('#hist').innerHTML = h.length ? h.map(x => `<li>${cover(x.titulo, x.autor || '', x.livro_key, x.capa)}<div><b>${esc(x.titulo)}</b><small>${esc(x.autor || '')}${x.indicado_por?.length ? ' · indicado por ' + esc(names(x.indicado_por)) : ''}</small></div><span class="hr"><small class="mut">Ciclo ${esc(x.ciclo)} · ${esc(fmtD(x.escolhido_em))}</small>${S.myRead.has(norm(x.titulo)) ? '<span class="tag ok">você leu ✓</span>' : `<button class="btn sm gh" data-markread="${esc(x.id)}">Marcar como lido</button>`}</span></li>`).join('') : '<li style="display:block;border:0"><div class="empty">Ainda nenhum. O primeiro sai deste ciclo.</div></li>' }
function rMem() { const adm = isAdm(), v1 = new Set(S.voters[1]), v2 = new Set(S.voters[2]), ph = S.x.ph;
  $('#memN').textContent = S.members.length + (S.members.length === 1 ? ' pessoa' : ' pessoas');
  $('#mem').innerHTML = S.members.map(m => { const n = S.ind.filter(b => b.user_id === m.user_id).length, me = m.user_id === S.me;
    const tags = [m.papel === 'admin' ? '<span class="tag adm">organiza</span>' : '', `<span class="tag${n ? ' ok' : ''}">indicou ${n}/${MI()}</span>`,
      ph !== 'ind' ? `<span class="tag${v1.has(m.user_id) ? ' ok' : ''}">${v1.has(m.user_id) ? 'votou na 1ª' : 'não votou na 1ª'}</span>` : '',
      ph === 'v2' || ph === 'fim' ? `<span class="tag${v2.has(m.user_id) ? ' ok' : ''}">${v2.has(m.user_id) ? 'votou na final' : 'não votou na final'}</span>` : ''].join('');
    const acts = adm && !me ? `<div class="mact">${m.papel === 'admin' ? `<button class="btn sm gh" data-role="${esc(m.user_id)}" data-to="membro">Tirar de organizador</button>` : `<button class="btn sm gh" data-role="${esc(m.user_id)}" data-to="admin">Tornar organizador</button>`}<button class="btn sm gh" data-kick="${esc(m.user_id)}">Remover</button></div>` : '<span></span>';
    return `<li><button class="asbtn0" data-prof="${esc(m.user_id)}" aria-label="Ver livros de ${esc(S.names[m.user_id] || 'Alguém')}">${avatar(m.user_id)}</button><div><button class="nmb" data-prof="${esc(m.user_id)}">${esc(S.names[m.user_id] || 'Alguém')}${me ? ' (você)' : ''}</button><div class="tags">${tags}<span class="tag lk">${S.readCount?.[m.user_id] ?? 0} lido${(S.readCount?.[m.user_id] ?? 0) === 1 ? '' : 's'}</span></div></div>${acts}</li>` }).join('') }
function rAdm() { if (!isAdm()) return; const {L, F, ph} = S.x, k = S.club, won = S.leit.find(l => l.ciclo === k.ciclo);
  const keepR = $('#aRem').value; $('#aRem').innerHTML = L.length ? L.map(g => `<option value="${esc(g.key)}">${esc(g.titulo)}</option>`).join('') : '<option value="">Nenhum livro</option>'; if (keepR && L.some(g => g.key === keepR)) $('#aRem').value = keepR;
  const keepW = $('#aWin').value, opts = (ph === 'v2' || ph === 'fim') ? [...F].sort((a, b) => v2c(b.key) - v2c(a.key)) : [];
  $('#aWin').innerHTML = opts.length ? opts.map(g => `<option value="${esc(g.key)}">${esc(g.titulo)}${ph === 'fim' ? ' (' + v2c(g.key) + ' votos)' : ''}</option>`).join('') : '<option value="">Os finalistas aparecem depois da 1ª votação</option>';
  if (keepW && opts.some(g => g.key === keepW)) $('#aWin').value = keepW;
  $('#aConf').disabled = !!won || !opts.length; $('#aConf').textContent = won ? 'Vencedor confirmado' : 'Confirmar vencedor';
  $('#aDraw').hidden = leaders().length < 2 || ph !== 'fim'; $('#aUndo').hidden = !won; $('#aNext').disabled = ph === 'fim';
  $('#aDel').hidden = k.criador !== S.me;
  const i = PH.findIndex(p => p.id === ph);
  $('#aCurL').textContent = ph === 'fim' ? 'Ciclo encerrado' : 'Fim da fase atual (' + PH[i].n + ')'; $('#aCur').disabled = ph === 'fim';
  $('#aPlan').textContent = 'Neste ciclo: ' + PH.slice(0, 3).map(p => p.n + (k[p.e] ? ' até ' + fmt(k[p.e]) : ' sem prazo')).join(' · ') + '. Ao salvar, as fases seguintes são recalculadas a partir do fim da fase atual.';
  fillAdm();
}
let admFilledFor = null;
function fillAdm() { const k = S.club, sig = JSON.stringify([k.id, k.nome, k.fim_ind, k.fim_v1, k.fim_v2, k.dur_ind, k.dur_v1, k.dur_v2, k.max_ind, k.max_v1, k.n_final, k.encontro, k.encontro_local, phase()]);
  if (admFilledFor === sig || $('#view-adm').contains(document.activeElement)) return; admFilledFor = sig;
  const ph = phase(), i = PH.findIndex(p => p.id === ph);
  $('#aNome').value = k.nome; $('#aCur').value = ph === 'fim' ? '' : toLocalInput(k[PH[i].e]);
  $('#dInd').value = k.dur_ind; $('#dV1').value = k.dur_v1; $('#dV2').value = k.dur_v2;
  $('#qInd').value = k.max_ind || 3; $('#qV1').value = k.max_v1 || 3; $('#qFin').value = k.n_final || 3;
  $('#aMeet').value = toLocalInput(k.encontro); $('#aMeetL').value = k.encontro_local || '' }
function rSide() { const {ph, L, F} = S.x, k = S.club, el = $('#side'), won = S.leit.find(l => l.ciclo === k.ciclo);
  const g = L.find(x => x.key === S.sel) || (S.sel && F.find(x => x.key === S.sel));
  if (!g) {
    if (won && !S.sel) { el.innerHTML = `<button class="x" data-close aria-label="Fechar">×</button>${cover(won.titulo, won.autor || '', won.livro_key, won.capa)}<span class="au">Livro da vez · ciclo ${esc(k.ciclo)}</span><h2>${esc(won.titulo)}</h2><span class="au">${esc(won.autor || '')}</span>${gLink(won)}`; return }
    const st = PH.findIndex(p => p.id === ph);
    el.innerHTML = `<button class="x" data-close aria-label="Fechar">×</button><h2 style="margin:8px 0 4px">Como funciona</h2><span class="au">Toque em um livro para ver os detalhes</span><div class="howto now">
      ${[['Indique até ' + MI(), `Você tem ${k.dur_ind}h. Se alguém já indicou o mesmo livro, conta como mais uma indicação.`], ['Vote em ' + MV(), `Por ${k.dur_v1}h, cada pessoa escolhe até ${livros(MV())}. Ninguém vê a contagem antes de fechar.`], ['Final entre os ' + NF(), `Os ${NF()} mais votados vão para a final, com ${k.dur_v2}h para votar em 1.`], ['Livro da vez', 'O vencedor aparece aqui e vai para a lista “Já lemos”.']]
        .map(([b, s], i) => `<div class="${i === st ? 'on' : ''}"><i>${i + 1}</i><p style="margin:0"><b>${b}</b><span>${esc(s)}</span></p></div>`).join('')}</div>`; return }
  const show1 = ph === 'v2' || ph === 'fim', inF = F.some(x => x.key === g.key), isMine = g.por.includes(S.me);
  let act = '';
  if (ph === 'ind') act = isMine ? `<button class="btn gh" data-act="unmine">Tirar minha indicação</button>` : mine().length < MI() ? `<button class="btn" data-act="addme">Indicar também</button>` : '';
  if (ph === 'v1') { const on = S.myV[1].includes(g.key); act = !on && S.myV[1].length >= MV() ? `<button class="btn gh" disabled>Você já escolheu ${MV()}</button>` : `<button class="btn${on ? ' gh' : ''}" data-act="v1">${on ? 'Tirar do meu voto' : 'Escolher este'}</button>` }
  if (ph === 'v2' && inF) act = S.myV[2][0] === g.key ? `<button class="btn gh" disabled>Seu voto ✓</button>` : `<button class="btn" data-act="v2">Votar neste</button>`;
  el.innerHTML = `<button class="x" data-close aria-label="Fechar">×</button>${cover(g.titulo, g.autor, g.key, g.capa)}<h2>${esc(g.titulo)}</h2><span class="au">${esc(g.autor || 'Autor não informado')}${g.paginas ? ' · ' + esc(g.paginas) + ' páginas' : ''}</span>
   <div class="stats"><div><b>${g.por.length}</b><small>Indicações</small></div><div><b>${show1 ? v1c(g.key) : '—'}</b><small>1ª votação</small></div><div><b>${ph === 'fim' && inF ? v2c(g.key) : '—'}</b><small>Final</small></div></div>
   <div class="why"><span><small>Indicado por</small><br>${esc(names(g.por))}</span>${g.notas.map(n => `<span><q>${esc(n.t)}</q><small>${esc(nm(n.uid))}</small></span>`).join('')}</div>${act}${gLink(g)}`;
}
const gLink = g => `<a class="ext" href="https://www.google.com/search?tbm=bks&q=${encodeURIComponent(g.titulo + ' ' + (g.autor || ''))}" target="_blank" rel="noopener">Ver sinopse no Google Livros ↗</a>`;

/* ============ BOOK SEARCH (autocomplete) ============ */
async function fetchBooks(q) {
  const gb = async extra => { try { const r = await fetch('https://www.googleapis.com/books/v1/volumes?maxResults=10&printType=books&country=BR' + extra + '&q=' + encodeURIComponent(q)); if (!r.ok) return [];
    const j = await r.json(); return (j.items || []).map(it => { const v = it.volumeInfo || {}; let c = v.imageLinks?.thumbnail || v.imageLinks?.smallThumbnail || ''; c = c.replace(/^http:/, 'https:').replace('&edge=curl', '');
      return {titulo: v.title || '', autor: (v.authors || []).slice(0, 2).join(', '), capa: safeUrl(c), paginas: v.pageCount || null, ano: (v.publishedDate || '').slice(0, 4), pt: v.language === 'pt'} }) } catch (e) { return [] } };
  const [pt, all] = await Promise.all([gb('&langRestrict=pt'), gb('')]);
  // edições em português primeiro; as outras só completam a lista
  let items = [...pt.filter(x => x.pt !== false), ...all.filter(x => x.pt), ...all.filter(x => !x.pt)];
  if (items.length < 3) { try { const r = await fetch('https://openlibrary.org/search.json?limit=8&lang=pt&fields=title,author_name,cover_i,number_of_pages_median,first_publish_year,language&q=' + encodeURIComponent(q)); if (r.ok) { const j = await r.json();
    const ol = (j.docs || []).map(d => ({titulo: d.title || '', autor: (d.author_name || []).slice(0, 2).join(', '), capa: d.cover_i ? `https://covers.openlibrary.org/b/id/${d.cover_i}-M.jpg` : null, paginas: d.number_of_pages_median || null, ano: d.first_publish_year || '', pt: (d.language || []).includes('por')}));
    items = [...items, ...ol.filter(x => x.pt), ...ol.filter(x => !x.pt)] } } catch (e) {} }
  const seen = new Set();
  return items.filter(x => x.titulo).map(x => ({...x, titulo: x.titulo.slice(0, 140), autor: x.autor.slice(0, 100)})).filter(x => { const k = norm(x.titulo) + '|' + norm(x.autor); if (seen.has(k)) return false; seen.add(k); return true }).slice(0, 8);
}
const ACS = [];
function makeAC(o) {
  const st = {items: [], hi: -1, seq: 0, timer: null, pick: null}, t = o.t, box = o.box;
  const render = () => {
    const own = `<button type="button" role="option" data-ac="-1" class="own"><span class="ownp">+</span><span><b>Usar “${esc(t.value.trim())}” como digitei</b><small>Bom para edições brasileiras que a busca não encontra</small></span></button>`;
    box.innerHTML = own + (st.items.length ? st.items.map((x, i) => `<button type="button" role="option" data-ac="${i}" class="${i === st.hi ? 'hi' : ''}">${cover(x.titulo, x.autor, norm(x.titulo), x.capa)}<span><b>${esc(x.titulo)}</b><small>${esc(x.autor || 'Autor desconhecido')}${x.ano ? ' · ' + esc(x.ano) : ''}${x.pt ? '' : ' · outro idioma'}</small></span></button>`).join('') : '<p>Nada encontrado na busca. Pode usar o título que você digitou.</p>');
    box.hidden = false; t.setAttribute('aria-expanded', 'true') };
  st.close = () => { clearTimeout(st.timer); box.hidden = true; t.setAttribute('aria-expanded', 'false'); st.seq++ };
  const pick = i => {
    if (i === -1) { st.close(); o.onChange?.(); return o.a.focus() }
    const x = st.items[i]; if (!x) return;
    const typed = t.value.trim(), a = norm(typed), bb = norm(x.titulo);
    // edição em outra língua com título diferente do digitado: fica o título em português e uma capa desenhada
    const keep = !x.pt && a.length >= 4 && sim(a, bb) < .6 && !bb.includes(a) && !a.includes(bb);
    const titulo = keep ? typed : x.titulo;
    t.value = titulo; o.a.value = x.autor; st.pick = {titulo, capa: keep ? null : x.capa, paginas: x.paginas};
    st.close(); o.onChange?.(); o.next?.focus();
    if (keep) toast('Mantive o título em português e peguei o autor da edição estrangeira.');
  };
  st.current = () => st.pick && st.pick.titulo === t.value ? st.pick : null;
  t.addEventListener('input', () => { const v = t.value.trim(); if (st.pick && st.pick.titulo !== t.value) st.pick = null; o.onChange?.(); clearTimeout(st.timer);
    if (v.length < 3) return st.close();
    st.timer = setTimeout(async () => { if (t.value.trim().length < 3 || document.activeElement !== t) return; const s = ++st.seq, items = await fetchBooks(v + (o.a.value ? ' ' + o.a.value : '')); if (s !== st.seq) return; st.items = items; st.hi = -1; render() }, 380) });
  t.addEventListener('keydown', e => { if (box.hidden || !st.items.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); st.hi = (st.hi + (e.key === 'ArrowDown' ? 1 : -1) + st.items.length) % st.items.length; render() }
    else if (e.key === 'Enter' && st.hi > -1) { e.preventDefault(); pick(st.hi) } else if (e.key === 'Escape') st.close() });
  o.a.addEventListener('input', () => o.onChange?.());
  box.addEventListener('mousedown', e => e.preventDefault());
  box.addEventListener('click', e => { const b = e.target.closest('[data-ac]'); if (b) pick(+b.dataset.ac) });
  ACS.push(st); return st;
}
document.addEventListener('click', e => { if (!e.target.closest('.acw')) ACS.forEach(a => a.close()) });
const acInd = makeAC({t: $('#iT'), a: $('#iA'), box: $('#ac'), next: $('#iP'), onChange: () => dupCheck()});
const acRead = makeAC({t: $('#rT'), a: $('#rA'), box: $('#rAc'), next: $('#rC'), onChange: () => readDup()});

/* ============ DEDUPE ============ */
function findDup(t, a) { const k = norm(t); if (k.length < 2 || !S.x) return null; return S.x.L.find(g => same(g, k, norm(a))) || null }
function dupCheck() { const d = $('#dup'), g = findDup($('#iT').value, $('#iA').value);
  if (!g) { d.hidden = true; return } d.hidden = false; d.className = 'dup' + (g.por.includes(S.me) ? ' bad' : '');
  d.textContent = g.por.includes(S.me) ? `Você já indicou “${g.titulo}”.` : `“${g.titulo}”${g.autor ? ' de ' + g.autor : ''} já foi indicado por ${names(g.por)}. Se você indicar, ele não se repete: conta como mais uma indicação.` }

/* ============ ACTIONS ============ */
async function run(fn, ok) { if (S.busy) return false; S.busy = true;
  try { const r = await fn(); if (r?.error) throw r.error; if (ok) toast(ok); await loadClub(); render(); return r?.data ?? true }
  catch (e) { toast(errMsg(e)); return false } finally { S.busy = false } }
async function addBook(t, a, p, capa, paginas) { t = t.trim(); a = (a || '').trim(); if (!t) return;
  if (phase() !== 'ind') return toast('As indicações estão fechadas.');
  if (mine().length >= MI()) return toast('Cada pessoa indica até ' + livros(MI()) + '.');
  const g = findDup(t, a); if (g && g.por.includes(S.me)) return toast('Você já indicou esse livro.');
  const ok = await run(() => sb.from('indicacoes').insert({club_id: S.cid, ciclo: S.club.ciclo, user_id: S.me, titulo: t.slice(0, 140), autor: a.slice(0, 100), porque: (p || '').trim().slice(0, 400), capa: safeUrl(capa) || (g && safeUrl(g.capa)) || null, paginas: paginas || (g && g.paginas) || null}),
    g ? 'Somado a “' + g.titulo + '”: agora são ' + (g.por.length + 1) + ' indicações.' : 'Livro indicado!');
  if (ok) { $('#fAdd').reset(); acInd.pick = null; $('#dup').hidden = true }
}
async function vote1(k) { if (phase() !== 'v1') return; const c = S.myV[1], n = c.includes(k) ? c.filter(x => x !== k) : [...c, k];
  if (n.length > MV()) return toast('Você já escolheu ' + MV() + '. Tire um para trocar.');
  const prev = S.myV[1]; S.myV[1] = n; render();
  const ok = await run(() => n.length ? sb.from('votos').upsert({club_id: S.cid, ciclo: S.club.ciclo, rodada: 1, user_id: S.me, escolhas: n, updated_at: new Date().toISOString()}, {onConflict: 'club_id,ciclo,rodada,user_id'})
    : sb.from('votos').delete().match({club_id: S.cid, ciclo: S.club.ciclo, rodada: 1, user_id: S.me}), n.length === MV() ? 'Voto salvo! Seus ' + livros(MV()) + ' estão escolhidos.' : null);
  if (!ok) { S.myV[1] = prev; render() } }
async function vote2(k) { if (phase() !== 'v2') return; const prev = S.myV[2]; S.myV[2] = [k]; render();
  const ok = await run(() => sb.from('votos').upsert({club_id: S.cid, ciclo: S.club.ciclo, rodada: 2, user_id: S.me, escolhas: [k], updated_at: new Date().toISOString()}, {onConflict: 'club_id,ciclo,rodada,user_id'}), 'Voto registrado!');
  if (!ok) { S.myV[2] = prev; render() } }
function pick(k) { S.sel = k; render(); if (matchMedia('(max-width:900px)').matches) $('#side').classList.add('open') }
function fromHash() { const h = location.hash.slice(1); return Object.keys(HASH).find(k => HASH[k] === h) }
function go(v) { if (v === 'perfil') return openProfile(S.me); S.view = v; S.sel = null; $('#side').classList.remove('open'); render(); window.scrollTo({top: 0}) }
async function copy(text, ok) { try { await navigator.clipboard.writeText(text); toast(ok) } catch (e) { toast(text) } }
const armed = {};
function arm(btn, label, fn) { const id = btn.id || btn.dataset.kick || 'x'; if (armed[id] && Date.now() - armed[id] < 5000) { armed[id] = 0; btn.textContent = btn.dataset.label || btn.textContent; return fn() }
  armed[id] = Date.now(); btn.dataset.label = btn.dataset.label || btn.textContent; btn.textContent = label; setTimeout(() => { if (armed[id]) { armed[id] = 0; btn.textContent = btn.dataset.label } }, 5000) }

document.addEventListener('click', e => {
  const t = e.target;
  if (t.closest('#more')) { $('#more').hidden = true; if (!t.closest('.more-card')) return }
  const a = t.closest('[data-act]'); if (a) { const x = a.dataset.act;
    if (x === 'logout') return logout();
    if (x === 'more') { $('#more').hidden = !$('#more').hidden; return }
    if (x === 'theme') { $('#dd').hidden = true; const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; LS.set('clube:tema', t); return applyTheme(t) }
    if (x === 'clubs') { $('#dd').hidden = true; return loadClubs().then(showClubs) }
    if (x === 'myprof') { $('#dd').hidden = true; return openProfile(S.me) }
    if (x === 'rename') { $('#dd').hidden = true; $('#nName').value = S.profile?.nome || ''; return $('#dlgName').showModal() }
    if (x === 'invite') return copy(inviteUrl(), 'Link de convite copiado! Quem abrir cria a conta e já entra no clube.');
    const g = S.x?.L.find(y => y.key === S.sel) || S.x?.F.find(y => y.key === S.sel); if (!g) return;
    if (x === 'v1') return vote1(g.key); if (x === 'v2') return vote2(g.key);
    if (x === 'addme') return addBook(g.titulo, g.autor, '', g.capa, g.paginas);
    if (x === 'unmine') { const b = mine().find(b => same(g, norm(b.titulo), norm(b.autor))); if (b) run(() => sb.from('indicacoes').delete().eq('id', b.id), 'Indicação retirada.') } return }
  if (t.closest('#bMe')) { $('#dd').hidden = !$('#dd').hidden; return }
  if (!t.closest('.menu')) $('#dd').hidden = true;
  const cc = t.closest('[data-club]'); if (cc) return openClub(cc.dataset.club);
  const nb = t.closest('.nb'); if (nb) return go(nb.dataset.v);
  const vb = t.closest('[data-vk]'); if (vb) { S.sel = vb.dataset.vk; return S.x.ph === 'v1' ? vote1(vb.dataset.vk) : vote2(vb.dataset.vk) }
  const bk = t.closest('.bk'); if (bk && !t.closest('#clubList')) return pick(bk.dataset.k);
  const rm = t.closest('[data-rm]'); if (rm) return run(() => sb.from('indicacoes').delete().eq('id', rm.dataset.rm), 'Indicação retirada.');
  const ch = t.closest('#fChips .chip'); if (ch) { S.fI = ch.dataset.f; return render() }
  if (t.closest('[data-close]')) { $('#side').classList.remove('open'); S.sel = null; return render() }
  const ro = t.closest('[data-role]'); if (ro) return run(() => sb.from('club_members').update({papel: ro.dataset.to}).match({club_id: S.cid, user_id: ro.dataset.role}), ro.dataset.to === 'admin' ? 'Agora essa pessoa também organiza.' : 'Papel atualizado.');
  const bg = t.closest('[data-go]'); if (bg) return go(bg.dataset.go);
  const pf = t.closest('[data-prof]'); if (pf) return openProfile(pf.dataset.prof);
  const mr = t.closest('[data-markread]'); if (mr) { const l = S.leit.find(x => x.id === mr.dataset.markread); if (l) addRead(l.titulo, l.autor, '', l.capa, null, null); return }
  const st = t.closest('[data-star]'); if (st) { const n = +st.dataset.star; S.nota = S.nota === n ? 0 : n; return paintStars() }
  const rr = t.closest('[data-unread]'); if (rr) return arm(rr, 'Confirmar', async () => { const {error} = await sb.from('lidos').delete().eq('id', rr.dataset.unread); if (error) return toast(errMsg(error)); toast('Tirado da sua estante.'); loadLidos(S.prof) });
  const kk = t.closest('[data-kick]'); if (kk) return arm(kk, 'Confirmar remoção', () => run(() => sb.from('club_members').delete().match({club_id: S.cid, user_id: kk.dataset.kick}), 'Pessoa removida do clube.'));
});
$('#fAdd').addEventListener('submit', e => { e.preventDefault(); acInd.close(); const p = acInd.current(); addBook($('#iT').value, $('#iA').value, $('#iP').value, p?.capa, p?.paginas) });
$('#q').addEventListener('input', e => { S.q = e.target.value; render() });
window.addEventListener('hashchange', () => { const v = fromHash(); if (v && v !== S.view && S.club) { S.view = v; render() } });
$('#fName').addEventListener('submit', async e => { if (e.submitter?.value !== 'ok') return; const n = $('#nName').value.trim().slice(0, 60); if (!n) return;
  const {error} = await sb.from('profiles').update({nome: n}).eq('id', S.me); if (error) return toast(errMsg(error));
  S.profile.nome = n; S.names[S.me] = n; show(S.club ? 'app' : 'clubs'); if (S.club) render(); toast('Nome atualizado.') });
$('#bLeave').addEventListener('click', e => arm(e.currentTarget, 'Clique de novo para sair', async () => {
  const admins = S.members.filter(m => m.papel === 'admin'); if (isAdm() && admins.length === 1 && S.members.length > 1) return toast('Você é a única pessoa que organiza. Torne alguém organizador antes de sair.');
  const {error} = await sb.from('club_members').delete().match({club_id: S.cid, user_id: S.me}); if (error) return toast(errMsg(error));
  LS.set('clube:atual', null); await loadClubs(); showClubs(); toast('Você saiu do clube.') }));

/* admin */
const clampH = v => Math.min(720, Math.max(1, Math.round(+v || 24)));
function planFrom(i, endMs, d) { const p = {}, keys = ['fim_ind', 'fim_v1', 'fim_v2'], ds = [d.dur_ind, d.dur_v1, d.dur_v2]; let t = endMs;
  p[keys[i]] = new Date(endMs).toISOString(); for (let j = i + 1; j < 3; j++) { t += ds[j] * 36e5; p[keys[j]] = new Date(t).toISOString() } return p }
$('#aSave').addEventListener('click', () => { const k = S.club, ph = phase(), i = PH.findIndex(p => p.id === ph);
  const d = {dur_ind: clampH($('#dInd').value), dur_v1: clampH($('#dV1').value), dur_v2: clampH($('#dV2').value)};
  const q = (id, lo, hi, def) => Math.min(hi, Math.max(lo, Math.round(+$(id).value || def)));
  const qs = {max_ind: q('#qInd', 1, 50, 3), max_v1: q('#qV1', 1, 10, 3), n_final: q('#qFin', 2, 10, 3)};
  if (qs.max_ind < (k.max_ind || 3) && S.members.some(m => S.ind.filter(b => b.user_id === m.user_id).length > qs.max_ind)) toast('Atenção: quem já indicou mais que ' + qs.max_ind + ' continua com as indicações que fez.');
  const patch = {nome: $('#aNome').value.trim().slice(0, 60) || k.nome, ...d, ...qs, encontro: fromLocalInput($('#aMeet').value), encontro_local: $('#aMeetL').value.trim().slice(0, 120)};
  if (ph !== 'fim') { const v = $('#aCur').value, end = v ? new Date(v).getTime() : (ms(k[PH[i].e]) || Date.now() + d[PH[i].d] * 36e5);
    if (end <= Date.now()) return toast('O fim da fase atual precisa ser no futuro. Para fechar agora, use “Encerrar fase atual agora”.');
    Object.assign(patch, planFrom(i, end, d)) }
  admFilledFor = null; run(() => sb.from('clubs').update(patch).eq('id', S.cid), 'Organização salva.') });
$('#aNext').addEventListener('click', e => arm(e.currentTarget, 'Clique de novo para encerrar', () => { const ph = phase(), i = PH.findIndex(p => p.id === ph); if (i > 2) return;
  const k = S.club, now = Date.now() - 1000, patch = planFrom(i, now, {dur_ind: k.dur_ind, dur_v1: k.dur_v1, dur_v2: k.dur_v2});
  admFilledFor = null; run(() => sb.from('clubs').update(patch).eq('id', S.cid), PH[i].n + ' encerrada. ' + (PH[i + 1] ? PH[i + 1].n + ' aberta!' : '')) }));
$('#aRemB').addEventListener('click', () => { const k = $('#aRem').value; if (!k) return; const g = S.x.L.find(x => x.key === k);
  run(() => sb.from('removidos').insert({club_id: S.cid, ciclo: S.club.ciclo, livro_key: k}), '“' + (g?.titulo || '') + '” saiu da lista.') });
$('#aDraw').addEventListener('click', () => { const l = leaders(); if (l.length < 2) return; const g = l[Math.floor(Math.random() * l.length)]; $('#aWin').value = g.key; toast('Sorteado: “' + g.titulo + '”. Clique em Confirmar vencedor para valer.') });
$('#aConf').addEventListener('click', () => { const k = $('#aWin').value, g = S.x.F.find(x => x.key === k); if (!g) return;
  confettiFor = null; run(() => sb.from('leituras').insert({club_id: S.cid, ciclo: S.club.ciclo, livro_key: g.key, titulo: g.titulo, autor: g.autor || '', capa: safeUrl(g.capa), indicado_por: g.por}), 'Vencedor confirmado: “' + g.titulo + '”!').then(ok => { if (ok) go('fim') }) });
$('#aUndo').addEventListener('click', e => arm(e.currentTarget, 'Clique de novo para desfazer', () => run(() => sb.from('leituras').delete().match({club_id: S.cid, ciclo: S.club.ciclo}), 'Vencedor desfeito.')));
$('#aNew').addEventListener('click', e => arm(e.currentTarget, 'Clique de novo para começar', () => { admFilledFor = null;
  run(() => sb.rpc('novo_ciclo', {p_club: S.cid}), 'Ciclo novo começou! Indicações abertas por ' + S.club.dur_ind + 'h.').then(ok => { if (ok) go('ind') }) }));
$('#aCode').addEventListener('click', e => arm(e.currentTarget, 'Clique de novo para trocar', () => run(() => sb.rpc('trocar_codigo', {p_club: S.cid}), 'Código novo gerado.')));
$('#aDel').addEventListener('click', e => arm(e.currentTarget, 'Tem certeza? Clique de novo', async () => {
  const {error} = await sb.from('clubs').delete().eq('id', S.cid); if (error) return toast(errMsg(error));
  LS.set('clube:atual', null); await loadClubs(); showClubs(); toast('Clube excluído.') }));

/* ============ ESTANTE PESSOAL ============ */
S.lidos = null; S.prof = null; S.nota = 0; S.myRead = new Set(); S.readCount = {};
const stars = n => n ? '<span class="stars-v" aria-label="' + n + ' de 5">' + '★'.repeat(n) + '<i>' + '★'.repeat(5 - n) + '</i></span>' : '';
function paintStars() { $$('#rStars [data-star]').forEach(b => { const on = +b.dataset.star <= S.nota; b.classList.toggle('on', on); b.setAttribute('aria-checked', +b.dataset.star === S.nota ? 'true' : 'false') });
  $('#rStarsL').textContent = S.nota ? ['Não gostei', 'Mais ou menos', 'Bom', 'Muito bom', 'Amei!'][S.nota - 1] : 'Sem nota' }
async function loadReadCounts() { const ids = S.members.map(m => m.user_id); if (!ids.length) return;
  const {data} = await sb.from('lidos').select('user_id,titulo').in('user_id', ids);
  S.readCount = {}; S.myRead = new Set(); (data || []).forEach(r => { S.readCount[r.user_id] = (S.readCount[r.user_id] || 0) + 1; if (r.user_id === S.me) S.myRead.add(norm(r.titulo)) }); if (S.club) { rMem(); rHist() } }
async function loadLidos(uid) { const {data, error} = await sb.from('lidos').select('*').eq('user_id', uid).order('created_at', {ascending: false});
  if (uid !== S.prof) return; if (error) toast(errMsg(error)); S.lidos = data || []; rPerfil(); loadReadCounts() }
function openProfile(uid, quiet) { S.prof = uid; S.lidos = null; S.view = 'perfil'; S.sel = null; $('#side').classList.remove('open'); if (!quiet) { render(); window.scrollTo({top: 0}) } loadLidos(uid) }
function rPerfil() { if (S.view !== 'perfil' || !S.prof) return; const uid = S.prof, mine = uid === S.me, L = S.lidos, nome = mine ? myName() : (S.names[uid] || 'Alguém');
  const pg = (L || []).reduce((a, b) => a + (b.paginas || 0), 0), ns = (L || []).filter(b => b.nota), avg = ns.length ? (ns.reduce((a, b) => a + b.nota, 0) / ns.length).toFixed(1).replace('.', ',') : null;
  $('#profHead').innerHTML = `${avatar(uid).replace('class="av"', 'class="av big"')}<div><h1>${esc(nome)}${mine ? ' <span class="pill">você</span>' : ''}</h1><p class="mut">${L ? `${L.length} livro${L.length === 1 ? '' : 's'} lido${L.length === 1 ? '' : 's'}${pg ? ' · ' + pg.toLocaleString('pt-BR') + ' páginas' : ''}${avg ? ' · nota média ' + avg : ''}` : 'Carregando…'}</p></div>${mine ? '' : '<button class="btn sm gh" data-go="mem">Ver membros</button>'}`;
  $('#readAdd').hidden = !mine;
  $('#readT').textContent = mine ? 'Minha estante' : 'Estante de ' + nome.split(' ')[0];
  $('#readN').textContent = L ? L.length + (L.length === 1 ? ' livro' : ' livros') : '';
  $('#gRead').innerHTML = !L ? '<div class="empty" style="grid-column:1/-1">Carregando…</div>' : L.length ? L.map(b => `<div class="rb">${mine ? `<button class="rm" data-unread="${esc(b.id)}" aria-label="Tirar ${esc(b.titulo)}">×</button>` : ''}${cover(b.titulo, b.autor, norm(b.titulo), b.capa)}<b>${esc(b.titulo)}</b><small>${esc(b.autor || 'Autor não informado')}</small>${stars(b.nota)}${b.comentario ? `<q>${esc(b.comentario)}</q>` : ''}</div>`).join('')
    : `<div class="empty" style="grid-column:1/-1">${mine ? 'Sua estante está vazia. Adicione acima os livros que você já leu!' : nome.split(' ')[0] + ' ainda não adicionou livros.'}</div>`;
}
function readDup() { const d = $('#rDup'), k = norm($('#rT').value); const hit = k.length > 1 && (S.lidos || []).find(b => S.prof === S.me && sim(norm(b.titulo), k) >= .85);
  d.hidden = !hit; if (hit) d.textContent = `“${hit.titulo}” já está na sua estante.` }
async function addRead(titulo, autor, comentario, capa, paginas, nota) { titulo = (titulo || '').trim(); if (!titulo) return false;
  if (S.myRead.has(norm(titulo))) { toast('Esse livro já está na sua estante.'); return false }
  const {error} = await sb.from('lidos').insert({user_id: S.me, titulo: titulo.slice(0, 140), autor: (autor || '').trim().slice(0, 100), comentario: (comentario || '').trim().slice(0, 400), capa: safeUrl(capa), paginas: paginas || null, nota: nota || null});
  if (error) { toast(errMsg(error)); return false }
  toast('Adicionado à sua estante!'); S.myRead.add(norm(titulo)); if (S.prof === S.me) loadLidos(S.me); else loadReadCounts(); return true }
$('#fRead').addEventListener('submit', async e => { e.preventDefault(); acRead.close(); const p = acRead.current(), b = e.submitter; if (b) b.disabled = true;
  const ok = await addRead($('#rT').value, $('#rA').value, $('#rC').value, p?.capa, p?.paginas, S.nota); if (b) b.disabled = false;
  if (ok) { $('#fRead').reset(); acRead.pick = null; S.nota = 0; paintStars(); $('#rDup').hidden = true } });
$('#rStars').innerHTML = [1, 2, 3, 4, 5].map(n => `<button type="button" data-star="${n}" role="radio" aria-checked="false" aria-label="${n} estrela${n > 1 ? 's' : ''}">★</button>`).join('') + '<span id="rStarsL" class="mut small">Sem nota</span>';

/* ============ BOOT ============ */
(async () => {
  const p = new URLSearchParams(location.search).get('c');
  if (p) { LS.set('clube:convite', p.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12)); history.replaceState(null, '', location.pathname + location.hash) }
  sb.auth.onAuthStateChange((ev, s) => {
    if (ev === 'PASSWORD_RECOVERY') { S.me = null; return setTimeout(() => showRecovery(s)) }
    if (ev === 'SIGNED_OUT') { if (S.me) { S.me = null; teardown(); setTimeout(showAuth) } return }
    if ((ev === 'SIGNED_IN' || ev === 'INITIAL_SESSION') && s && $('#fRecover').hidden) setTimeout(() => onSession(s));
  });
  const {data, error} = await sb.auth.getSession();
  if (error || !data.session) { if ($('#scr-app').hidden && $('#scr-clubs').hidden && $('#fRecover').hidden) showAuth() }
})();
}
