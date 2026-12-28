// Sincroniza PC y iPhone con un archivo en un repo PRIVADO de GitHub. El token queda solo en cada equipo.
const NUBE = 'sistema-nube', BASE = 'sistema-base', ARCHIVO = 'sistema.json';
const Nube = {
  cfg: JSON.parse(localStorage.getItem(NUBE) || 'null'), estado: '', ocupado: false, otra: false, t: 0,
  async api(ruta, op = {}) {
    const r = await fetch(`https://api.github.com/repos/${this.cfg.repo}${ruta}`, { cache: 'no-store', ...op, headers: { Authorization: `Bearer ${this.cfg.token}`, Accept: 'application/vnd.github+json' } });
    if (r.ok) return r.json(); const e = new Error('HTTP ' + r.status); e.s = r.status; throw e;
  },
  async leer() { try { const j = await this.api('/contents/' + ARCHIVO); return { sha: j.sha, S: JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(j.content.replace(/\s/g, '')), c => c.charCodeAt(0)))) }; } catch (e) { if (e.s === 404) return { S: null }; throw e; } },
  escribir(S, sha) { let b = ''; for (const c of new TextEncoder().encode(JSON.stringify(S))) b += String.fromCharCode(c); return this.api('/contents/' + ARCHIVO, { method: 'PUT', body: JSON.stringify({ message: 'Registro ' + hoy(), content: btoa(b), ...(sha && { sha }) }) }); },
  async conectar(repo, token) {
    const antes = this.cfg; this.cfg = { repo, token };
    try { const r = await this.api(''); if (!r.private) { this.cfg = antes; return 'Ese repo es público. Cámbialo a privado antes de conectar.'; } }
    catch (e) { this.cfg = antes; return e.s === 401 ? 'GitHub no reconoce ese token. Cópialo otra vez.' : e.s === 404 ? 'No encuentro ese repo con este token. Revisa el nombre y el permiso.' : 'No pude llegar a GitHub. Revisa tu conexión.'; }
    localStorage.setItem(NUBE, JSON.stringify(this.cfg)); localStorage.removeItem(BASE); await this.sincronizar(); return '';
  },
  desconectar() { this.cfg = null; this.estado = ''; localStorage.removeItem(NUBE); localStorage.removeItem(BASE); },
  pronto() { if (!this.cfg) return; clearTimeout(this.t); this.t = setTimeout(() => this.sincronizar(), 2500); },
  async sincronizar() {
    if (!this.cfg) return; if (this.ocupado) { this.otra = true; return; }
    this.ocupado = true; clearTimeout(this.t);
    try {
      for (let i = 0; ; i++) {
        const { S: suyo, sha } = await this.leer(); if (suyo && suyo.v !== 2) throw new Error('versión');
        const b = JSON.parse(localStorage.getItem(BASE) || 'null'), foto = copia(S);
        // Primera conexión de este equipo: se compara contra un registro vacío, para no perder lo ya anotado aquí.
        // Si algo choca de verdad, manda lo que ya estaba en la nube
        const u = suyo ? copia(unir(b || { ...nuevo(), dias: Object.fromEntries(Object.keys({ ...S.dias, ...suyo.dias }).map(k => [k, diaVacio()])) }, S, suyo, b ? 'mio' : 'suyo')) : copia(S);
        if (suyo && b === null) u.inicio = suyo.inicio < S.inicio ? suyo.inicio : S.inicio;
        try { if (!igual(u, suyo)) await this.escribir(u, sha); } catch (e) { if ((e.s === 409 || e.s === 422) && i < 3) continue; throw e; }
        // Lo que se haya tocado mientras se subía no se pierde
        const antes = JSON.stringify(S); S = unir(foto, S, u); if (JSON.stringify(S) !== antes) { localStorage.setItem(CLAVE, JSON.stringify(S)); alLlegar(); }
        localStorage.setItem(BASE, JSON.stringify(u)); this.estado = 'ok'; break;
      }
    } catch (e) { this.estado = e.s === 401 || e.s === 403 ? 'token' : e.message === 'versión' ? 'version' : 'red'; }
    this.ocupado = false; pintarNube(); if (this.otra) { this.otra = false; this.pronto(); }
  }
};
