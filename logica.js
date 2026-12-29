// Cálculos puros. El XP y los niveles SIEMPRE se derivan de los registros: corregir un día corrige todo.
// Las listas que crecen (comidas, pesos, pruebas, hábitos) son objetos por id, para poder unir PC y iPhone sin perder nada.
const CLAVE = 'sistema-v2';
const DIA_MS = 864e5;
const p2 = n => String(n).padStart(2, '0');
const claveDe = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const fecha = k => { const [a, m, d] = k.split('-').map(Number); return new Date(a, m - 1, d, 12); };
const mover = (k, n) => { const d = fecha(k); d.setDate(d.getDate() + n); return claveDe(d); };
const entre = (a, b) => Math.round((fecha(b) - fecha(a)) / DIA_MS);
const dow = k => fecha(k).getDay();
// El día cambia a las 4 a.m., para que una cena de madrugada cuente en el día correcto
const hoy = () => claveDe(new Date(Date.now() - 4 * 36e5));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const porId = l => Object.fromEntries(l.map(x => [x.id, x]));
const copia = o => JSON.parse(JSON.stringify(o));

const nuevo = () => ({ v: 2, inicio: hoy(), dias: {}, peso: {}, pruebas: {}, propias: {}, semanas: {}, habitos: porId(copia(HABITOS).map((h, i) => ({ ...h, o: i }))), cofres: {}, compras: {}, premios: porId(copia(PREMIOS)), fondo: '', ambiente: '', visto: 1, marcas: porId(copia(MARCAS).map((m, i) => ({ ...m, o: i }))), med: {}, frases: '', pausas: {} });
// Lo registrado con versiones anteriores se conserva; solo cambian las misiones del perro
function migrar(S) { for (const h of HABITOS) if (h.a === 'shiro' && !S.habitos[h.id]) S.habitos[h.id] = { ...copia(h), o: HABITOS.indexOf(h) }; for (const id of ['perrom', 'perrop']) { const h = S.habitos[id]; if (h) { h.a = 'shiro'; if (!h.fin) h.fin = hoy(); } }
  // v4: hobbies concretos, premios suyos y cosméticos por racha (lo gastado en fondos vuelve como hojas)
  if (S.habitos.hobby && !S.habitos.jugar) S.habitos.hobby.fin = S.habitos.hobby.fin || hoy();
  for (const id of ['piano', 'dibujo', 'jugar']) if (!S.habitos[id]) S.habitos[id] = { ...copia(HABITOS.find(h => h.id === id)), o: 50 + HABITOS.findIndex(h => h.id === id) };
  // Una sola vez: las sesiones de 15 pasan a 30 (si después él las cambia, se respeta)
  if (!S.media) { for (const id of ['piano', 'dibujo']) if (S.habitos[id].min === 15) S.habitos[id].min = 30; S.media = 1; }
  if (!S.premios.rappi) { for (const [id, n] of [['peli', 'Noche de película'], ['tarde', 'Tarde entera de juego sin culpa'], ['juego', 'Un juego de mi lista']]) if (S.premios[id] && S.premios[id].n === n) S.premios[id].fin = hoy(); for (const p of PREMIOS) if (!S.premios[p.id] || S.premios[p.id].fin) S.premios[p.id] = copia(p); }
  for (const id in S.compras) if (S.compras[id] && S.compras[id].o) S.compras[id] = null;
  for (const [i, m] of MARCAS.entries()) if (!S.marcas[m.id]) S.marcas[m.id] = { ...copia(m), o: i };
  return S; }
// Pausas por área: { id: { r: área, a: primer día, b: día en que vuelve ('' = sigue en pausa) } }. Los días pasados en pausa no cuentan como faltas
const pausaDe = (S, r, k) => Object.values(S.pausas || {}).find(p => p && p.r === r && p.a <= k && (!p.b || k < p.b));
const enPausa = (S, r, k) => !!pausaDe(S, r, k);
const descansa = (S, k) => Object.keys(AREAS).every(r => enPausa(S, r, k));
function pausar(S, areas, si, k = hoy()) {
  S.pausas = S.pausas || {};
  for (const r of areas) if (si) { if (!enPausa(S, r, k)) S.pausas[uid()] = { r, a: k, b: '' }; }
    else for (const [id, p] of Object.entries(S.pausas)) if (p && p.r === r && !p.b) { if (p.a >= k) S.pausas[id] = null; else p.b = k; }
}
const diaVacio = () => ({ hab: {}, sal: {}, ej: {}, cardio: 0, min: {}, modoMin: false, com: {}, agua: 0, sue: { a: '', b: '' }, libre: false, nota: '', ansias: 0 });
const diaDe = (S, k) => S.dias[k] || diaVacio();
const comidasDe = d => Object.entries(d.com).filter(([, c]) => c).sort((a, b) => a[0] < b[0] ? -1 : 1).map(([id, c]) => ({ ...c, _id: id }));
// Mediciones de una marca en orden: [{ f, v }]. El peso conserva su lugar de siempre (S.peso)
const serie = (S, id) => guarda('s' + id, () => serieDe(S, id));
function serieDe(S, id) { const r = {}; for (const p of Object.values(S.pruebas)) if (p[id]) r[p.f] = p[id]; Object.assign(r, id === 'peso' ? S.peso : S.med[id]); return Object.keys(r).filter(f => r[f]).sort().map(f => ({ f, v: r[f] })); }
const marcasDe = S => Object.values(S.marcas).filter(m => !m.fin).sort((a, b) => (a.o ?? 99) - (b.o ?? 99));
function haciaMeta(m, l) { if (!l.length) return 0; const v = l[l.length - 1].v, a = l[0].v; return Math.max(0, Math.min(1, m.menos ? (v <= m.meta ? 1 : a > m.meta ? (a - v) / (a - m.meta) : 0) : v / m.meta)); }
// Qué toca medir: el peso cuando cumple su plazo y, de lo demás, una sola prueba por día (la más atrasada)
function medirEn(S, k) {
  const L = marcasDe(S).map(m => { const l = serie(S, m.id), a = l.filter(x => x.f < k).pop(); return { m, a, ya: l.some(x => x.f === k), de: a ? entre(a.f, k) - m.cada : 999 - (m.o ?? 99) }; }), otras = L.filter(x => x.m.id !== 'peso'), h = otras.filter(x => x.ya);
  const pa = enPausa(S, 'ejercicio', k);
  return [...L.filter(x => x.m.id === 'peso' && (x.ya || !pa && x.de >= 0)), ...(h.length || pa ? h : otras.filter(x => x.de >= 0).sort((x, y) => y.de - x.de).slice(0, 1))];
}
function rangoDe(S) { const m = marcas(S); let r = 0; for (let i = 1; i < RANGOS.length; i++) if (PRUEBAS.filter(p => supera(p, m[p.id], RANGOS[i])).length >= 3) r = i; return r; }
const habitosDe = S => Object.values(S.habitos).filter(h => !h.fin).sort((a, b) => (a.o ?? 99) - (b.o ?? 99));

// ---- Ejercicio y comida
const semanaDe = (S, k) => Math.max(0, Math.floor(entre(S.inicio, k) / 7));
const tipoDe = k => SEMANA[dow(k)];
const seriesDe = (S, e, k) => e.series[Math.min(semanaDe(S, k), e.series.length - 1)];
const cardioMeta = (S, k) => CARDIO_MIN[Math.min(semanaDe(S, k), CARDIO_MIN.length - 1)];
function avance(S, k) {
  const d = diaDe(S, k), t = tipoDe(k), min = MINIMA.filter(e => d.min[e.id]).length / MINIMA.length;
  let full = 0;
  if (t === 'fuerza') { let h = 0, m = 0; for (const e of FUERZA) { const s = seriesDe(S, e, k); m += s; h += Math.min(s, (d.ej[e.id] || []).length); } full = h / m; }
  else if (t === 'cardio') full = Math.min(1, d.cardio / cardioMeta(S, k));
  return { t, full, min };
}
const entreno = (S, k) => { const a = avance(S, k); return a.full >= 0.5 || a.min === 1; };
const macros = d => comidasDe(d).reduce((a, c) => ({ k: a.k + c.k, p: a.p + c.p, c: a.c + c.c, g: a.g + c.g }), { k: 0, p: 0, c: 0, g: 0 });
const regreso = (S, k) => { const a = mover(k, -1); return a >= S.inicio && !enPausa(S, 'ejercicio', a) && tipoDe(a) !== 'descanso' && !entreno(S, a); };
function horasSueno(d) { if (!d.sue.a || !d.sue.b) return 0; const m = t => { const [h, x] = t.split(':').map(Number); return h * 60 + x; }; return ((m(d.sue.b) - m(d.sue.a) + 1440) % 1440) / 60; }

// ---- Hábitos
const lunesDe = k => mover(k, -((dow(k) + 6) % 7));
const semanaKs = k => { const l = lunesDe(k); return TODOS.map(i => mover(l, i)); };
const hechos = (S, id, ks) => ks.filter(x => diaDe(S, x).hab[id] >= ((S.habitos[id] || {}).min || 1)).length;
// Memoria de cálculo: la app la vacía con fresco() en cada cambio; sin llamarla (pruebas, chequeo) no se usa
let memo = null; const fresco = () => { memo = new Map(); };
function guarda(c, f) { if (!memo) return f(); if (!memo.has(c)) memo.set(c, f()); return memo.get(c); }
const diasDesc = S => guarda('dias', () => Object.keys(S.dias).sort().reverse());
function ultimaVez(S, id, antes) { for (const k of diasDesc(S)) if (k < antes && S.dias[k].hab[id]) return k; return ''; }
function toca(S, h, k) {
  const d = diaDe(S, k); if (d.hab[h.id]) return true;
  if (h.fin || d.sal[h.id]) return false;
  if (h.f.t === 'dias') return h.f.d.includes(dow(k));
  if (h.f.t === 'cada') { const u = ultimaVez(S, h.id, k); return !u || entre(u, k) >= h.f.n; }
  return hechos(S, h.id, semanaKs(k)) < h.f.n;
}
const DIAS_C = ['do', 'lu', 'ma', 'mi', 'ju', 'vi', 'sá'];
function textoFrec(f) {
  if (f.t === 'cada') return f.n === 1 ? 'Todos los días' : `Cada ${f.n} días`;
  if (f.t === 'semana') return `${f.n} ${f.n === 1 ? 'vez' : 'veces'} por semana`;
  return f.d.length === 7 ? 'Todos los días' : [1, 2, 3, 4, 5, 6, 0].filter(x => f.d.includes(x)).map(x => DIAS_C[x]).join(', ');
}

// ---- Misiones del día: las que se calculan solas y los hábitos
function misiones(S, k) {
  const d = diaDe(S, k), a = avance(S, k), m = macros(d), hs = horasSueno(d), nc = comidasDe(d).length, L = [];
  L.push({ id: '_sueno', n: 'Registrar cómo dormí', a: 'sueno', m: 'm', p: hs ? 1 : 0, xp: hs >= META.sueno[0] && hs <= META.sueno[1] ? 25 : 12, s: hs ? `${hs.toFixed(1)} horas` : 'Hora de dormir y despertar' });
  if (a.t !== 'descanso') { const usaMin = a.min > 0 && a.full * 60 < a.min * 30; L.push({ id: '_entreno', n: a.t === 'fuerza' ? 'Entrenar fuerza' : 'Caminata rápida', a: 'ejercicio', m: 'd', p: usaMin ? a.min : a.full, xp: usaMin ? 30 : 60, s: d.modoMin ? 'Versión de 10 minutos' : a.t === 'fuerza' ? `${FUERZA.length} ejercicios, 45 min` : `${d.cardio} de ${cardioMeta(S, k)} min` }); }
  L.push({ id: '_comida', n: 'Registrar mis comidas', a: 'comida', m: 'd', p: Math.min(1, nc / 3), xp: 20, s: `${m.k} de ${META.kcal} kcal` });
  L.push({ id: '_prot', n: 'Llegar a la proteína', a: 'comida', m: 'd', p: Math.min(1, m.p / META.prot), xp: 15, todo: true, s: `${m.p} de ${META.prot} g` });
  L.push({ id: '_agua', n: 'Tomar agua', a: 'comida', m: 'd', p: Math.min(1, d.agua / META.agua), xp: 10, s: `${d.agua} de ${META.agua} vasos` });
  for (const { m: x, a, ya } of medirEn(S, k)) L.push({ id: '_m:' + x.id, n: x.id === 'peso' ? 'Pesarme' : 'Medir: ' + x.n.toLowerCase(), a: 'ejercicio', m: x.id === 'peso' ? 'm' : 'd', p: ya ? 1 : 0, xp: 15, libre: true, s: a ? `La última vez: ${a.v} ${x.u}` : 'Primera medición' });
  for (const h of Object.values(S.habitos).sort((x, y) => (x.o ?? 99) - (y.o ?? 99))) if (toca(S, h, k)) {
    const u = h.f.t === 'cada' ? ultimaVez(S, h.id, k) : '';
    const v = h.min || h.v || 1, q = d.hab[h.id] || 0;
    L.push({ id: h.id, h, n: h.n, a: h.a, m: h.m, v, min: h.min, q: Math.min(q, v), p: Math.min(1, q ? (v > 1 ? q / v : 1) : 0), xp: ESFUERZO[h.e], libre: h.f.t === 'semana', s: h.f.t === 'semana' ? `${h.min ? h.min + ' min, ' : ''}${hechos(S, h.id, semanaKs(k))} de ${h.f.n} esta semana` : v > 1 ? `${Math.min(q, v)} de ${v} ${h.min ? 'min' : 'hoy'}` : u ? `Hace ${entre(u, k)} ${entre(u, k) === 1 ? "día" : "días"}` : textoFrec(h.f) });
  }
  // En pausa solo se ve lo que igual hizo, y suma sin exigir
  return L.filter(x => { if (!enPausa(S, x.a, k)) return true; x.libre = true; return x.p > 0; });
}
const xpDe = m => m.todo && m.p < 1 ? 0 : Math.round(m.xp * m.p);
const xpDia = (S, k) => guarda('x' + k, () => xpDiaDe(S, k));
function xpDiaDe(S, k) {
  const r = {}, ya = S.dias[k]; if (!ya) return r;
  for (const m of misiones(S, k)) { const x = xpDe(m); if (x) r[m.a] = (r[m.a] || 0) + x; }
  if (entreno(S, k) && regreso(S, k)) r.ejercicio = (r.ejercicio || 0) + 20;
  return r;
}
const suma = o => Object.values(o).reduce((a, b) => a + b, 0);
const xpAreas = (S, hasta = '9') => guarda('a' + hasta, () => xpAreasDe(S, hasta));
function xpAreasDe(S, hasta) { const r = {}; for (const a in AREAS) r[a] = 0; for (const k in S.dias) if (k <= hasta) { const x = xpDia(S, k); for (const a in x) r[a] += x[a]; } return r; }
const escala = (x, base, paso) => { let n = 1; while (x >= base + paso * (n - 1)) { x -= base + paso * (n - 1); n++; } return { n, x, de: base + paso * (n - 1) }; };
const xpTotal = S => suma(xpAreas(S)) + rangoDe(S) * 200;
const nivel = S => escala(xpTotal(S), 150, 25);
const nivelArea = x => escala(x, 50, 20);
// Amanece por completo con el 75% del día: no hace falta un día perfecto
const luz = (S, k) => guarda('l' + k, () => luzDe(S, k));
function luzDe(S, k) { let h = 0, t = 0; for (const m of misiones(S, k)) { h += xpDe(m); if (!m.libre) t += m.xp; } return Math.min(1, h / Math.max(20, t * 0.75)); }
const conquistados = S => Object.keys(S.dias).filter(k => luz(S, k) >= 1).length;

// ---- Pentágono, racha, hojas y cofres. Todo se deriva también
const estad = (S, hasta) => { const x = xpAreas(S, hasta); return STATS.map(s => ({ ...s, xp: s.a.reduce((t, a) => t + x[a], 0) })).map(s => { const v = nivelArea(s.xp); return { ...s, niv: v.n, x: v.x, de: v.de }; }); };
const DIA_RACHA = 0.4;
// Un día cuenta con el 40%. Cada semana tiene un descanso que no la rompe, y hoy no la rompe mientras no termine
function racha(S, k = hoy()) { let n = luz(S, k) >= DIA_RACHA ? 1 : 0; const usado = {}; for (let i = mover(k, -1); i >= S.inicio; i = mover(i, -1)) { if (luz(S, i) >= DIA_RACHA) { n++; continue; } if (descansa(S, i)) continue; const l = lunesDe(i); if (usado[l]) break; usado[l] = 1; } return n; }
function azar(t) { let h = 2166136261; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return (h >>> 0) / 4294967296; }
// La mejor racha de siempre, con la misma regla: es la que abre las mejoras
const mejorRacha = S => guarda('mr', () => mejorRachaDe(S));
function mejorRachaDe(S) { let n = 0, max = racha(S); const u = {}; for (let k = S.inicio, h = hoy(); k <= h; k = mover(k, 1)) { if (luz(S, k) >= DIA_RACHA) max = Math.max(max, ++n); else if (k < h && !descansa(S, k)) { const l = lunesDe(k); if (u[l]) n = 0; u[l] = 1; } } return max; }
// Caerse y volver: ayer no salió, hoy no empieza (caido) / cuántas veces volvió después de fallar
const activos = S => Object.keys(S.dias).filter(k => luz(S, k) >= DIA_RACHA).sort();
const caido = S => { const h = hoy(), a = mover(h, -1); return luz(S, h) === 0 && luz(S, a) < DIA_RACHA && !descansa(S, a) && activos(S).some(k => k < a); };
const levantadas = S => { const l = activos(S); return l.filter((k, i) => { if (i) for (let x = mover(l[i - 1], 1); x < k; x = mover(x, 1)) if (!descansa(S, x)) return true; return false; }).length; };
// Lo que trae cada cofre depende solo de su fecha: es igual en la PC y en el iPhone
function cofre(S, k) { const ab = Object.keys(S.cofres).filter(x => S.cofres[x]).sort(), i = ab.indexOf(k), r = azar('c' + k); const oro = i >= 0 && i % 4 === 3; return { h: oro ? 45 + Math.floor(r * 45) : 10 + Math.floor(r * 18), oro }; }
const cofresListos = S => Object.keys(S.dias).filter(k => !S.cofres[k] && luz(S, k) >= 1).sort();
const hojas = S => Math.max(0, Math.floor(suma(xpAreas(S)) / 10) + Object.keys(S.cofres).filter(k => S.cofres[k]).reduce((t, k) => t + cofre(S, k).h, 0) - Object.values(S.compras).filter(Boolean).reduce((t, c) => t + c.p, 0));
const abiertas = (S, m = mejorRacha(S)) => Object.keys(OBJETOS).filter(o => m >= OBJETOS[o].d);
// '' = siempre la última que abrió; 'campo' y 'nada' = sin fondo o sin ambiente
const puesto = (S, t, ab = abiertas(S)) => S[t] === 'campo' || S[t] === 'nada' ? '' : ab.includes(S[t]) ? S[t] : ab.filter(o => OBJETOS[o].t === t).pop() || '';
const minutosDe = (S, id, ks) => (ks || Object.keys(S.dias)).reduce((t, k) => t + (diaDe(S, k).hab[id] || 0), 0);
// El rato propio de hoy: de lo que le gusta, lo que lleva más tiempo sin tocar
function ratoDe(S, k) { const l = misiones(S, k).filter(m => m.min && m.a === 'hobbies'); return l.some(m => m.p >= 1) ? null : l.sort((x, y) => { const a = ultimaVez(S, x.id, k), b = ultimaVez(S, y.id, k); return a < b ? -1 : a > b ? 1 : 0; })[0] || null; }
const broteDe = n => BROTES.filter(b => n >= b.niv).length;

const supera = (p, v, r) => v > 0 && (p.menos ? v <= r[p.id] : v >= r[p.id]);
const marcas = S => guarda('m', () => marcasMax(S));
function marcasMax(S) {
  const r = { flex: 0, plan: 0, sent: 0, dos: 0 };
  for (const k in S.dias) for (const i of ['flex', 'plan']) r[i] = Math.max(r[i], ...(S.dias[k].ej[i] || [0]));
  for (const i in r) for (const { v } of serie(S, i)) r[i] = i === 'dos' ? (r.dos ? Math.min(r.dos, v) : v) : Math.max(r[i], v);
  return r;
}
const libreEn = (S, k) => semanaKs(k).find(x => diaDe(S, x).libre) || '';

// Une dos copias a partir de la última versión común. Si ambos cambiaron lo mismo, gana "gana".
const esObj = x => x && typeof x === 'object' && !Array.isArray(x);
const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function unir(base, mio, suyo, gana = 'mio') {
  if (igual(mio, suyo) || igual(suyo, base)) return mio;
  if (igual(mio, base)) return suyo;
  if (esObj(mio) && esObj(suyo)) {
    const b = esObj(base) ? base : {}, r = {};
    for (const k of new Set([...Object.keys(suyo), ...Object.keys(mio)])) { const v = unir(b[k], mio[k], suyo[k], gana); if (v !== undefined) r[k] = v; }
    return r;
  }
  return gana === 'mio' ? mio : suyo;
}

function informe(S, dias = 7, hasta = hoy()) {
  const ks = []; for (let i = dias - 1; i >= 0; i--) { const k = mover(hasta, -i); if (k >= S.inicio) ks.push(k); }
  const n = nivel(S), xa = xpAreas(S), L = [`CHEQUEO DEL SISTEMA, ${ks[0]} a ${hasta} (${ks.length} días)`];
  L.push(`Inicio ${S.inicio} | Rango ${RANGOS[rangoDe(S)].r} | Nivel ${n.n} (${n.x}/${n.de} XP) | Días conquistados ${ks.filter(k => luz(S, k) >= 1).length} de ${ks.length}`);
  L.push('Áreas: ' + Object.keys(AREAS).map(a => `${AREAS[a].n} niv ${nivelArea(xa[a]).n} (+${ks.reduce((s, k) => s + (xpDia(S, k)[a] || 0), 0)})`).join(', '));
  L.push('Pentágono: ' + estad(S).map(s => `${s.n} nivel ${s.niv}`).join(', ') + ` | Racha ${racha(S, hasta)} días, mejor ${mejorRacha(S)}, volvió ${levantadas(S)} veces después de fallar`);
  const pz = Object.values(S.pausas || {}).filter(p => p && p.a <= hasta && (!p.b || p.b > ks[0])); if (pz.length) L.push('En pausa: ' + pz.map(p => `${AREAS[p.r].n} (desde ${p.a}${p.b ? `, volvió ${p.b}` : ''})`).join(', '));
  L.push('', 'MARCAS'); for (const m of marcasDe(S)) L.push(`- ${m.n} (${m.u}, meta ${m.meta}, cada ${m.cada} días): ${serie(S, m.id).slice(-8).map(x => `${x.f} ${x.v}`).join(', ') || 'sin medir'}`);
  L.push('', 'HÁBITOS');
  for (const h of habitosDe(S)) { const u = ultimaVez(S, h.id, mover(hasta, 1)), c = hechos(S, h.id, ks); L.push(`- ${h.n} [${AREAS[h.a].n}, ${textoFrec(h.f)}]: ${c}${h.f.t === 'dias' ? ` de ${ks.filter(k => h.f.d.includes(dow(k))).length}` : ''}, última ${u || 'nunca'}${h.min ? `, ${minutosDe(S, h.id, ks)} min` : ''}`); }
  L.push('', 'DÍAS'); let sk = 0, sp = 0, c = 0, sh = 0, ch = 0;
  for (const k of ks) {
    const d = diaDe(S, k), m = macros(d), a = avance(S, k), co = comidasDe(d), hs = horasSueno(d);
    if (co.length >= 2) { sk += m.k; sp += m.p; c++; } if (hs) { sh += hs; ch++; }
    L.push(`${k} [${a.t}] entreno ${Math.round(a.full * 100)}%${a.min ? `, mínimo ${Math.round(a.min * 100)}%` : ''}, luz ${Math.round(luz(S, k) * 100)}%, agua ${d.agua}, sueño ${hs ? `${hs.toFixed(1)}h (${d.sue.a} a ${d.sue.b})` : 'sin dato'}${d.libre ? ', banquete' : ''}${d.ansias ? `, ansias ${d.ansias}` : ''}`);
    const e = FUERZA.filter(x => (d.ej[x.id] || []).length).map(x => `${x.n} ${d.ej[x.id].join('-')}`); if (e.length) L.push('  ' + e.join('; '));
    if (co.length) L.push(`  ${m.k} kcal, P${m.p} C${m.c} G${m.g}: ` + co.map(x => `${x.h} ${x.n}${x.q !== 1 ? ' x' + x.q : ''}`).join('; '));
    if (d.nota) L.push('  Nota: ' + d.nota);
  }
  if (c) L.push('', `Promedio en ${c} días con 2 o más comidas: ${Math.round(sk / c)} kcal, ${Math.round(sp / c)} g proteína`);
  if (ch) L.push(`Promedio de sueño en ${ch} días: ${(sh / ch).toFixed(1)} h`);
  const s = S.semanas[lunesDe(hasta)]; if (s) L.push(`Lo que funcionó: ${s.bien || '-'}`, `Lo que estorbó: ${s.mal || '-'}`);
  return L.join('\n');
}
