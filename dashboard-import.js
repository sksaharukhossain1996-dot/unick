/* UNICK Management - client-list import helpers (pure functions, no Firebase).
   Loaded by dashboard.html before the app script. Exposes window.CLIMP and,
   under Node, module.exports - so the same code the dashboard runs is the code
   the tests run. */
(function (global) {
  'use strict';

  function parseCSV(text) {
    var rows = [], row = [], cell = '', q = false, i, c;
    var s = String(text || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    for (i = 0; i < s.length; i++) {
      c = s[i];
      if (q) {
        if (c === '"') {
          if (s[i + 1] === '"') { cell += '"'; i++; }
          else q = false;
        } else cell += c;
      } else if (c === '"') q = true;
      else if (c === ',') { row.push(cell); cell = ''; }
      else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
      else cell += c;
    }
    row.push(cell);
    if (row.length > 1 || row[0] !== '') rows.push(row);
    return rows;
  }

  function objectToRow(o) {
    return [
      o.country, o.business || o.name, o.category, o.city, o.phone, o.email,
      o.website, o.websiteStatus || o['website status'], o.rating, o.reviews,
      o.status, o.address || o.note
    ];
  }

  var HEADERS = {
    country: ['country'],
    business: ['business', 'business name', 'name', 'shop', 'shop name'],
    category: ['category', 'what they sell', 'type', 'service'],
    city: ['city', 'area', 'town'],
    phone: ['phone', 'mobile', 'contact', 'phone number'],
    email: ['email', 'e-mail', 'mail'],
    website: ['website', 'site', 'url', 'website url'],
    websiteStatus: ['website status', 'site status'],
    rating: ['rating'],
    reviews: ['reviews', 'review count'],
    status: ['status'],
    address: ['address', 'note', 'weakness', 'weakness + address', 'remarks']
  };

  function parseImport(text, filename) {
    var raw = String(text == null ? '' : text).replace(/^\uFEFF/, '').trim();
    if (!raw) throw new Error('the file is empty');
    var looksJson = /\.json$/i.test(filename || '') || raw.charAt(0) === '{' || raw.charAt(0) === '[';
    if (looksJson) {
      var obj;
      try { obj = JSON.parse(raw); } catch (e) { throw new Error('the JSON is not valid (' + e.message + ')'); }
      var rows;
      if (Array.isArray(obj)) rows = obj;
      else if (obj && typeof obj === 'object' && obj.data !== undefined) {
        rows = Array.isArray(obj.data) ? obj.data : JSON.parse(obj.data);
      } else if (obj && typeof obj === 'object' && Array.isArray(obj.rows)) rows = obj.rows;
      else throw new Error('the JSON must be a list of rows, or a stored chunk with a "data" list');
      if (!Array.isArray(rows) || !rows.length) throw new Error('the JSON holds no rows');
      return { rows: rows.map(function (r) { return Array.isArray(r) ? r : objectToRow(r || {}); }), source: 'json' };
    }
    var table = parseCSV(raw);
    if (!table.length) throw new Error('no rows found in the CSV');
    var head = table[0].map(function (h) { return String(h || '').toLowerCase().trim(); });
    var keys = Object.keys(HEADERS);
    var looksHeader = head.some(function (h) {
      return keys.some(function (k) { return HEADERS[k].indexOf(h) >= 0; });
    });
    var idx = {};
    keys.forEach(function (k) {
      idx[k] = looksHeader ? head.findIndex(function (h) { return HEADERS[k].indexOf(h) >= 0; }) : -1;
    });
    var body = looksHeader ? table.slice(1) : table;
    var pick = function (r, i) { return i >= 0 ? r[i] : ''; };
    var out = body.filter(function (r) {
      return r.some(function (c) { return String(c == null ? '' : c).trim() !== ''; });
    }).map(function (r) {
      if (!looksHeader) return r;
      return keys.map(function (k) { return pick(r, idx[k]); });
    });
    if (!out.length) throw new Error('the CSV holds no rows');
    return { rows: out, source: 'csv' };
  }

  function validateRows(rows) {
    var errors = [], out = [];
    (rows || []).forEach(function (r, i) {
      var n = i + 1;
      if (!Array.isArray(r)) { errors.push('row ' + n + ': not a row'); return; }
      var a = r.map(function (v) { return v == null ? '' : String(v).trim(); });
      while (a.length < 12) a.push('');
      if (a.length > 12) a.length = 12;
      if (!a[0]) { errors.push('row ' + n + ': no country'); return; }
      if (!a[1]) { errors.push('row ' + n + ': no business name'); return; }
      if (!a[2]) a[2] = 'Retail';
      if (!a[7]) a[7] = a[6] ? 'Has website' : 'No website';
      if (['No website', 'Has website', 'Unknown'].indexOf(a[7]) < 0) a[7] = 'Unknown';
      if (!a[10]) a[10] = 'New';
      out.push(a);
    });
    return { ok: errors.length === 0, rows: out, errors: errors };
  }

  function normName(s) { return String(s == null ? '' : s).toLowerCase().replace(/[^a-z0-9]/g, ''); }
  function last10(s) { return String(s == null ? '' : s).replace(/\D/g, '').slice(-10); }

  function dedupe(rows, existing) {
    var seenPh = {}, seenNm = {};
    (existing || []).forEach(function (r) {
      if (!Array.isArray(r)) return;
      var p = last10(r[4]); if (p.length === 10) seenPh[p] = 1;
      var nm = normName(r[1]); if (nm) seenNm[nm] = 1;
    });
    var fresh = [], dupes = [];
    (rows || []).forEach(function (r) {
      var p = last10(r[4]), nm = normName(r[1]);
      var dup = (p.length === 10 && seenPh[p] === 1) || (nm && seenNm[nm] === 1);
      if (dup) { dupes.push(r); return; }
      if (p.length === 10) seenPh[p] = 1;
      if (nm) seenNm[nm] = 1;
      fresh.push(r);
    });
    return { fresh: fresh, dupes: dupes };
  }

  function countryPrefix(c) {
    return String(c == null ? '' : c).replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase() || 'XX';
  }

  function nextChunkId(docs, country) {
    var list = (docs || []).filter(function (d) { return d && d.id; });
    var same = list.filter(function (d) { return normName(d.country) === normName(country); });
    var prefix = same.length ? String(same[0].id).split('-')[0] : countryPrefix(country);
    var max = -1;
    list.forEach(function (d) {
      var m = String(d.id).match(/^([A-Za-z]{2,3})-(\d+)$/);
      if (m && m[1] === prefix) {
        var n = parseInt(m[2], 10);
        if (n > max) max = n;
      }
    });
    return prefix + '-' + String(max + 1).padStart(2, '0');
  }

  function nextSeq(docs, country) {
    var max = -1;
    (docs || []).forEach(function (d) {
      if (country && normName(d && d.country) !== normName(country)) return;
      var n = Number(d && d.seq);
      if (isFinite(n) && n > max) max = n;
    });
    return max + 1;
  }

  function dryRun() {
    try { return /(\?|&)dryrun=1\b/.test(String(global.location && global.location.search || '')); }
    catch (e) { return false; }
  }

  var API = {
    parseCSV: parseCSV, parseImport: parseImport, validateRows: validateRows,
    dedupe: dedupe, normName: normName, last10: last10,
    nextChunkId: nextChunkId, nextSeq: nextSeq, countryPrefix: countryPrefix, dryRun: dryRun
  };
  global.CLIMP = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
