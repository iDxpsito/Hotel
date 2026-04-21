// ============================================================
//  js/db-adapter.js — Casona Santa Rosa
//  Incluye X-Api-Key en todos los requests
// ============================================================

(function () {

  class Query {
    constructor(table) {
      this._table   = table;
      this._op      = 'select';
      this._fields  = '*';
      this._filters = {};
      this._order   = null;
      this._limit   = null;
      this._single  = false;
      this._expand  = [];
      this._payload = null;
    }

    select(fields) {
      this._op     = 'select';
      this._fields = fields || '*';
      const rxJoin = /(\w+)\(([^)]+)\)/g;
      let m;
      while ((m = rxJoin.exec(fields)) !== null) {
        const tableName = m[1];
        let fk = tableName.replace(/iones$/, 'ion_id')
                           .replace(/des$/, 'd_id')
                           .replace(/es$/, '_id')
                           .replace(/s$/, '_id');
        this._expand.push(fk);
        this._fields = this._fields.replace(m[0], '').replace(/,{2,}/g,',').replace(/^,|,$/g,'');
      }
      if (!this._fields.trim() || this._fields === '*') this._fields = '*';
      return this;
    }

    insert(payload) { this._op = 'insert'; this._payload = payload; return this; }
    update(payload) { this._op = 'update'; this._payload = payload; return this; }
    delete()        { this._op = 'delete'; return this; }

    eq(f,v)   { this._filters[f] = `eq.${v}`;   return this; }
    neq(f,v)  { this._filters[f] = `neq.${v}`;  return this; }
    gte(f,v)  { this._filters[f] = `gte.${v}`;  return this; }
    lte(f,v)  { this._filters[f] = `lte.${v}`;  return this; }
    gt(f,v)   { this._filters[f] = `gt.${v}`;   return this; }
    lt(f,v)   { this._filters[f] = `lt.${v}`;   return this; }
    in(f,arr) { this._filters[f] = `in.(${Array.isArray(arr)?arr.join(','):arr})`; return this; }

    not(f, op, val) {
      const clean = String(val).replace(/^\(|\)$/g,'');
      if (op === 'in') {
        this._filters[f] = `not_in.(${clean})`;
      } else {
        this._filters[f] = `not_${op}.${val}`;
      }
      return this;
    }

    order(f, opts={}) {
      const pref = opts.ascending === false ? '-' : '';
      this._order = this._order ? this._order + ',' + pref + f : pref + f;
      return this;
    }

    limit(n)      { this._limit = n;     return this; }
    single()      { this._single = true; return this; }
    maybeSingle() { this._single = true; return this; }

    then(res, rej) { return this._exec().then(res, rej); }

    // Headers con API key para todos los requests
    _headers(extra = {}) {
      return { 'X-Api-Key': window.API_KEY || '', ...extra };
    }

    _wrapError(e) {
      if (!e) return null;
      if (typeof e === 'string') return { message: e };
      if (e.message) return e;
      return { message: String(e) };
    }

    async _exec() {
      const base = window.API_URL + '?table=' + this._table;

      try {
        if (this._op === 'select') {
          let url = base + '&select=' + encodeURIComponent(this._fields);
          for (const [k,v] of Object.entries(this._filters))
            url += `&${encodeURIComponent(k)}=${encodeURIComponent(v)}`;
          if (this._order)  url += '&order=' + encodeURIComponent(this._order);
          if (this._limit)  url += '&limit=' + this._limit;
          if (this._single) url += '&single=1';
          if (this._expand.length) url += '&expand=' + this._expand.join(',');
          const r = await fetch(url, { headers: this._headers() });
          const j = await r.json();
          return { data: j.data, error: this._wrapError(j.error) };
        }

        if (this._op === 'insert') {
          const r = await fetch(base, {
            method : 'POST',
            headers: this._headers({ 'Content-Type': 'application/json' }),
            body   : JSON.stringify(this._payload)
          });
          const j = await r.json();
          return { data: j.data, error: this._wrapError(j.error) };
        }

        if (this._op === 'update') {
          let url = base;
          for (const [k,v] of Object.entries(this._filters))
            url += `&${encodeURIComponent(k)}=${encodeURIComponent(v)}`;
          const r = await fetch(url, {
            method : 'PATCH',
            headers: this._headers({ 'Content-Type': 'application/json' }),
            body   : JSON.stringify(this._payload)
          });
          const j = await r.json();
          return { data: j.data, error: this._wrapError(j.error) };
        }

        if (this._op === 'delete') {
          let url = base;
          for (const [k,v] of Object.entries(this._filters))
            url += `&${encodeURIComponent(k)}=${encodeURIComponent(v)}`;
          const r = await fetch(url, { method: 'DELETE', headers: this._headers() });
          const j = await r.json();
          return { data: j.data, error: this._wrapError(j.error) };
        }

      } catch (e) {
        console.error('[DB]', e.message);
        return { data: null, error: { message: e.message } };
      }
    }
  }

  window.db = { from: (table) => new Query(table) };

})();