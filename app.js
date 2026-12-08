(() => {
'use strict';
const API = 'https://script.google.com/macros/s/AKfycbwl6IPqQCUW9_iWUZBo5AOM8VEYdfWDsJnq230miiRp-JAh4lJOEy5dXYz-bPzfojX0/exec', MAXKM = 500;
const $ = i => document.getElementById(i), eur = new Intl.NumberFormat('fr-BE', {style: 'currency', currency: 'EUR'});
const ls = {get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }};
const h = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const today = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
let code = ls.get('fv_code', null), Q = ls.get('fv_q', []), S = ls.get('fv_state', null), D = [], MODE = 1, busy = false;
const saveQ = () => ls.set('fv_q', Q);
const cents = km => Math.round(km * (S ? S.rate : 0) * 100);
function split(t, ids, w) { const sw = w.reduce((a, b) => a + b, 0), o = ids.map((d, i) => ({d, c: Math.floor(t * w[i] / sw)})); o[0].c += t - o.reduce((a, x) => a + x.c, 0); return o; }
function say(t, c) { const m = $('msg'); m.textContent = t || ''; m.className = c || ''; }
if (location.hash.length > 1) { // le code arrive dans le fragment du lien : on le range puis on l'efface de l'adresse
  const c = location.hash.slice(1).toLowerCase(); if (/^[0-9a-f]{32}$/.test(c)) { code = c; ls.set('fv_code', c); }
  history.replaceState(null, '', location.pathname + location.search);
}
var CUSTOM=false;
function rows(){return Array.prototype.slice.call($("pc").querySelectorAll(".rw"))}
function on(r){return r.querySelector("input[type=checkbox]").checked}
function checked(){return rows().filter(on).map(function(r){return r.dataset.id})}
function curKm(){if(MODE===1){var k=parseFloat($("k").value);return k>0?k:null}
  var a=parseInt($("s").value,10),b=$("e").value===""?NaN:parseInt($("e").value,10);return(b>=a)?b-a:null}
function equalize(){var n=checked().length,v=n?Math.round(10000/n)/100:0;rows().forEach(function(r){r.querySelector(".pi").value=v})}
function refresh(){
  var ids=checked(),km=curKm(),w=[],sum=0;
  rows().forEach(function(r){if(!on(r))return;var v=CUSTOM?(parseFloat(r.querySelector(".pi").value)||0):1;w.push(v);sum+=v});
  var t=$("tt"),ok=Math.abs(sum-100)<0.01,head=km?"Trajet : "+eur.format(cents(km)/100):"Montant calculé avec les km";
  if(CUSTOM){t.textContent=head+" · total des parts : "+Math.round(sum*100)/100+" %"+(ok?" ✓":" (doit faire 100 %)");t.className=ok?"m ok":"m err"}
  else{t.textContent=head+(km?" · parts égales":"");t.className="m"}
  var al=(km&&ids.length&&sum>0)?split(cents(km),ids,w):null;
  rows().forEach(function(r){var v=on(r),pi=r.querySelector(".pi"),u=r.querySelector(".u"),am=r.querySelector(".am"),sm=r.querySelector(".sm");
    pi.hidden=u.hidden=!(CUSTOM&&v);am.textContent="";sm.textContent="";if(!v||sum<=0)return;
    var pc=Math.round((CUSTOM?(parseFloat(pi.value)||0):1)/sum*10000)/100;
    if(al){var x=al.filter(function(y){return y.d===r.dataset.id})[0];am.textContent=eur.format(x.c/100);if(!CUSTOM)sm.textContent=pc+" %"}
    else if(!CUSTOM)am.textContent=pc+" %"})}
function buildPayers(pre){var c=$("pc");c.textContent="";
 D.forEach(function(d){var r=h("div","rw"),l=h("label"),i=document.createElement("input");r.dataset.id=d[0];i.type="checkbox";i.checked=pre.indexOf(d[0])>-1;
  i.onchange=function(){if(CUSTOM)equalize();refresh()};l.appendChild(i);l.appendChild(document.createTextNode(d[1]));r.appendChild(l);
  var rt=h("div","r"),ip=h("div","ip"),p=document.createElement("input");p.type="number";p.className="pi";p.min="0";p.max="100";p.step="1";p.inputMode="decimal";p.setAttribute("aria-label","Pourcentage "+d[1]);p.oninput=refresh;
  ip.appendChild(p);ip.appendChild(h("span","u","%"));rt.appendChild(ip);rt.appendChild(h("div","am"));rt.appendChild(h("div","sm"));r.appendChild(rt);c.appendChild(r)});
 equalize();refresh()}
function setSplit(c){CUSTOM=c;if(c)equalize();refresh()}
$("sp").onchange=function(){setSplit($("sp").value==="cu")};
["k","s","e"].forEach(function(i){$(i).oninput=refresh});

function setMode(m) { MODE = m; $('m1').className = m === 1 ? 'on' : ''; $('m2').className = m === 2 ? 'on' : ''; $('a1').hidden = m !== 1; $('a2').hidden = m !== 2; say(''); refresh(); }
$('m1').onclick = () => setMode(1); $('m2').onclick = () => setMode(2);
$('d').value = today();
function tab(n){[1,2,3].forEach(function(i){$("pg"+i).hidden=n!==i;$("t"+i).className=n===i?"on":""})}
$("t1").onclick=function(){tab(1)};$("t2").onclick=function(){tab(2)};$("t3").onclick=function(){tab(3)};
function calc(){var mo=$("cm").value,km=null,msg="";
 if(mo==="k"){var k=parseFloat($("ck").value);if(k>0)km=k}
 else if($("cs").value!==""&&$("ce").value!==""){var a=parseInt($("cs").value,10),b=parseInt($("ce").value,10);if(b>=a)km=b-a;else msg="Le compteur d’arrivée doit être supérieur ou égal au départ."}
 $("cr").textContent=eur.format((S?S.rate:0));$("cd").textContent=km!==null?km.toLocaleString("fr-BE")+" km":"—";$("cc").textContent=km!==null?eur.format(cents(km)/100):"—";$("cmsg").textContent=msg}
var CK="fv_calc";
function showMode(){var c=$("cm").value==="c";$("c1").hidden=c;$("c2").hidden=!c;calc()}
$("cm").onchange=showMode;
$("csv").onclick=function(){var s=parseInt($("cs").value,10);if(!(s>=0)||$("cs").value===""){$("cmsg").textContent="Indique le compteur au départ.";return}
 var d=new Date().toLocaleString("fr-BE",{dateStyle:"short",timeStyle:"short"});try{localStorage.setItem(CK,JSON.stringify({s:s,d:d}))}catch(e){}
 cmem(s,d)};
function cmem(s,d){$("cs").value=s;$("cs").readOnly=true;$("cst").textContent="Départ mémorisé : "+s+" ("+d+"). Tu peux fermer la page et saisir l’arrivée plus tard.";$("csv").hidden=true;$("cnew").hidden=false;calc()}
$("cnew").onclick=function(){try{localStorage.removeItem(CK)}catch(e){}
 $("cs").value="";$("ce").value="";$("cs").readOnly=false;$("cst").textContent="";$("csv").hidden=false;$("cnew").hidden=true;calc()};
["ck","cs","ce"].forEach(function(i){$(i).oninput=calc});calc();
try{var cr=JSON.parse(localStorage.getItem(CK)||"null");if(cr&&cr.s>=0){$("cm").value="c";cmem(cr.s,cr.d);showMode()}}catch(e){}

function opens() {
  const closed = new Set(Q.filter(o => o.t === 'close').map(o => o.id));
  const srv = (S ? S.open : []).filter(t => !closed.has(t.id));
  const loc = Q.filter(o => o.t === 'trip' && o.mode === 2 && o.e == null).map(o => ({id: o.id, by: S ? S.name : '', s: o.s, pay: o.pay, note: o.note}));
  return srv.concat(loc);
}
function closeTrip(t, e) {
  const q = Q.find(o => o.t === 'trip' && o.id === t.id);
  if (q) q.e = e; else Q.push({t: 'close', id: t.id, e});
  saveQ(); render(); sync();
}
function render() {
  $('login').hidden = !!code; $('app').hidden = !code;
  const q = $('q'); q.hidden = !Q.length; q.textContent = Q.length + ' en attente d’envoi';
  $('net').textContent = navigator.onLine ? '🟢 En ligne' : '🔴 Hors ligne'; $('who').textContent = S ? S.name : '';
  if (!code) return;
  $('rt').textContent = eur.format(S ? S.rate : 0);
  if (S && D.map(x => x[0]).join('|') !== S.people.join('|')) { D = S.people.map(n => [n, n]); buildPayers(S.owner ? [] : [S.name]); }
  const op = $('opens'); op.textContent = '';
  opens().forEach(t => {
    const c = h('section', 'card open'); c.appendChild(h('h2', null, '🚙 Trajet en cours'));
    c.appendChild(h('p', 'm', t.by + ' · départ compteur ' + t.s + ' · pour : ' + t.pay.join(', ') + (t.note ? ' · ' + t.note : '')));
    const w = h('div', 'f'), i = document.createElement('input'); i.type = 'number'; i.inputMode = 'numeric'; i.placeholder = 'Compteur au retour'; i.setAttribute('aria-label', 'Compteur au retour'); w.appendChild(i); c.appendChild(w);
    const bt = h('button', null, 'Terminer le trajet'), ms = h('p', 'err'); ms.style.fontSize = '14px';
    bt.onclick = () => { const e = parseInt(i.value, 10);
      if (!(e >= t.s)) { ms.textContent = 'Le compteur final doit être supérieur ou égal au départ (' + t.s + ').'; return; }
      if (e - t.s > MAXKM) { ms.textContent = 'Plus de ' + MAXKM + ' km : vérifie la saisie.'; return; }
      closeTrip(t, e); };
    c.appendChild(bt); c.appendChild(ms); op.appendChild(c);
  });
  const b = $('bal'); b.textContent = '';
  const line = (label, val, mu) => { const l = h('div', 'ln'); l.appendChild(h('div', mu ? 'm' : null, label)); l.appendChild(h('div', mu ? 'm' : 'big', eur.format(val))); b.appendChild(l); };
  if (!S) b.appendChild(h('p', 'm', 'Ouvre l’application une première fois avec du réseau pour charger les soldes.'));
  else {
    S.bal.forEach(x => line(S.owner ? (x.name === S.projet ? 'Le projet te doit' : x.name + ' te doit') : (x.name === S.projet ? 'Le projet doit à ' + S.proprio : 'Tu dois à ' + S.proprio), x.amount));
    if (S.owner) line('Ta part sur les trajets (non facturée)', S.own, 1);
    const n = Q.filter(o => o.t === 'trip').length; if (n) b.appendChild(h('p', 'm', '+ ' + n + ' trajet(s) en attente d’envoi, non inclus.'));
  }
  const hs = $('h'); hs.textContent = '';
  const row = (a1, a2, r) => { const l = h('div', 'ln'), a = h('div'); a.appendChild(h('div', null, a1)); a.appendChild(h('div', 'm', a2)); l.appendChild(a); l.appendChild(h('div', 'm', r)); hs.appendChild(l); };
  Q.filter(o => o.t === 'trip').reverse().forEach(o => row((S ? S.name : '') + ' · ' + (o.mode === 1 ? o.km + ' km' : o.e == null ? 'en cours' : (o.e - o.s) + ' km'), o.date + ' · ' + o.pay.join(', '), '⏳ en attente'));
  if (S) S.hist.forEach(t => row((t.by ? t.by + ' · ' : '') + t.km + ' km', t.date + ' · ' + t.pay.join(', '), 'total ' + eur.format(t.tot)));
  if (!hs.firstChild) hs.appendChild(h('p', 'm', 'Rien pour l’instant.'));
  refresh();
}
async function sync() {
  if (!code || busy) return; busy = true; let again = false;
  try {
    const r = await fetch(API, {method: 'POST', headers: {'Content-Type': 'text/plain;charset=utf-8'}, body: JSON.stringify({code, ops: Q.slice(0, 20)}), redirect: 'follow'});
    const j = await r.json();
    if (j.err === 'auth') { code = null; ls.set('fv_code', null); $('lm').textContent = 'Code refusé. Vérifie-le ou demande un nouveau lien.'; }
    else if (j.err === 'locked') say('Trop d’essais incorrects : réessaie dans 10 minutes.', 'err');
    else if (j.ok) {
      const done = new Set(), bad = [];
      j.results.forEach(x => { if (x.err && (x.err === 'serveur' || String(x.err).startsWith('colonnes'))) bad.push(x.err); else { done.add(x.id); if (x.err) bad.push(x.err); } });
      Q = Q.filter(o => !done.has(o.id)); saveQ(); S = j.state; ls.set('fv_state', S);
      if (bad.length) say('Envoi refusé ou en erreur : ' + bad.join(', '), 'err'); else again = Q.length > 0;
    }
  } catch (e) { /* hors ligne : on réessaiera */ }
  busy = false; render(); if (again) setTimeout(sync, 300);
}
$('lb').onclick = () => {
  const c = $('lc').value.trim().toLowerCase();
  if (!/^[0-9a-f]{32}$/.test(c)) { $('lm').textContent = 'Le code fait 32 caractères (chiffres et lettres a à f).'; return; }
  code = c; ls.set('fv_code', c); $('lm').textContent = ''; render(); sync();
};
$('go').onclick = () => {
  if (!S) { say('Une première connexion avec du réseau est nécessaire.', 'err'); return; }
  const date = $('d').value, note = $('n').value.trim().slice(0, 80), ids = checked(); let w = ids.map(() => 1);
  if (!date) { say('Indique la date.', 'err'); return; }
  if (!ids.length) { say('Coche au moins une personne à facturer.', 'err'); return; }
  if (CUSTOM) {
    let sum = 0; w = [];
    for (const id of ids) { const r = rows().find(x => x.dataset.id === id), v = parseFloat(r.querySelector('.pi').value); if (!(v > 0)) { say('Chaque pourcentage doit être supérieur à 0.', 'err'); return; } w.push(v); sum += v; }
    if (Math.abs(sum - 100) > 0.01) { say('Les pourcentages font ' + Math.round(sum * 100) / 100 + ' % : ils doivent totaliser 100 %.', 'err'); return; }
  }
  const op = {t: 'trip', id: uid(), date, mode: MODE, pay: ids, w, note}; let warn = '';
  if (MODE === 1) {
    const k = parseFloat($('k').value);
    if (!(k > 0)) { say('Indique un nombre de km supérieur à 0.', 'err'); return; }
    if (k > MAXKM) { say('Plus de ' + MAXKM + ' km : vérifie la saisie.', 'err'); return; }
    op.km = k;
  } else {
    const s = parseInt($('s').value, 10), e = $('e').value === '' ? null : parseInt($('e').value, 10);
    if ($('s').value === '' || !(s >= 0)) { say('Indique le compteur au départ.', 'err'); return; }
    if (e !== null && !(e >= s)) { say('Le compteur au retour doit être supérieur ou égal au départ.', 'err'); return; }
    if (e !== null && e - s > MAXKM) { say('Plus de ' + MAXKM + ' km : vérifie la saisie.', 'err'); return; }
    if (e === null && opens().some(t => t.by === S.name)) { say('Tu as déjà un trajet en cours : termine-le d’abord.', 'err'); return; }
    op.s = s; op.e = e; if (S.lo && s !== S.lo) warn = ' Attention : le dernier relevé connu est ' + S.lo + '.';
  }
  Q.push(op); saveQ();
  ['k', 's', 'e', 'n'].forEach(i => { $(i).value = ''; }); $('d').value = today();
  say((op.mode === 2 && op.e == null ? 'Départ enregistré ✓' : 'Trajet enregistré ✓') + (navigator.onLine ? '' : ' (envoi au retour du réseau)') + warn, warn ? 'wn' : 'ok');
  render(); sync();
};
window.addEventListener('online', sync); window.addEventListener('offline', render);
document.addEventListener('visibilitychange', () => { if (!document.hidden) sync(); });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
render(); sync();
})();
