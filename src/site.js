/* Moarbes LLP website: small renderer for the page templates (menus, filters, expandable sections). */
(function (G) {
  'use strict';
  var HOLE = /\{\{\s*([^}]+?)\s*\}\}/g;
  var TOK = /<!--[\s\S]*?-->|<\/?[a-zA-Z][a-zA-Z0-9-]*(?:\s+[^\s=\/>]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*\s*\/?>/g;
  var ATTR = /\s([^\s=\/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;

  function look(p, s) {
    p = p.trim();
    if (p === 'true') return true;
    if (p === 'false') return false;
    var v = s, ks = p.split('.');
    for (var i = 0; i < ks.length; i++) { if (v == null) return undefined; v = v[ks[i]]; }
    return v;
  }
  function esc(x, attr) {
    x = String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return attr ? x.replace(/"/g, '&quot;') : x;
  }
  function interp(s, sc, attr) {
    return s.replace(HOLE, function (m, p) { var v = look(p, sc); return v == null || v === false ? '' : esc(v, attr); });
  }
  function single(s) { var m = /^\s*\{\{\s*([^}]+?)\s*\}\}\s*$/.exec(s || ''); return m ? m[1] : null; }
  function attrs(t) {
    var out = [], m, body = t.replace(/^<\/?[a-zA-Z][a-zA-Z0-9-]*/, '').replace(/\/?>$/, '');
    ATTR.lastIndex = 0;
    while ((m = ATTR.exec(' ' + body))) out.push([m[1], m[2] != null ? m[2] : m[3] != null ? m[3] : m[4] != null ? m[4] : null]);
    return out;
  }
  function parse(src) {
    var root = { k: 'root', c: [] }, st = [root], last = 0, m;
    TOK.lastIndex = 0;
    while ((m = TOK.exec(src))) {
      if (m.index > last) st[st.length - 1].c.push({ k: 't', v: src.slice(last, m.index) });
      last = TOK.lastIndex;
      var t = m[0];
      if (t.slice(0, 4) === '<!--') continue;
      var mm = /^<(\/?)([a-zA-Z][a-zA-Z0-9-]*)/.exec(t), close = mm[1] === '/', name = mm[2].toLowerCase();
      if (name === 'sc-for' || name === 'sc-if') {
        if (close) { if (st.length > 1) st.pop(); }
        else { var n = { k: name, a: {}, c: [] }; attrs(t).forEach(function (a) { n.a[a[0].toLowerCase()] = a[1]; }); st[st.length - 1].c.push(n); st.push(n); }
        continue;
      }
      st[st.length - 1].c.push(close ? { k: 't', v: t } : { k: 'tag', name: mm[2], a: attrs(t), self: /\/>$/.test(t) });
    }
    if (last < src.length) root.c.push({ k: 't', v: src.slice(last) });
    return root;
  }
  function gen(node, sc, h, out) {
    for (var i = 0; i < node.c.length; i++) {
      var n = node.c[i];
      if (n.k === 't') out.push(interp(n.v, sc, false));
      else if (n.k === 'sc-if') { if (look(single(n.a.value) || 'false', sc)) gen(n, sc, h, out); }
      else if (n.k === 'sc-for') {
        var list = look(single(n.a.list) || '', sc) || [], as = n.a.as;
        for (var j = 0; j < list.length; j++) { var s2 = Object.create(sc); s2[as] = list[j]; gen(n, s2, h, out); }
      } else {
        var s = '<' + n.name;
        for (var k = 0; k < n.a.length; k++) {
          var an = n.a[k][0], av = n.a[k][1], lo = an.toLowerCase();
          if (lo.indexOf('hint-') === 0) continue;
          var one = single(av);
          if (/^on[a-z]+$/.test(lo) && one) {
            var fn = look(one, sc);
            if (typeof fn === 'function') { h.push(fn); s += ' data-dc-' + lo.slice(2) + '="' + (h.length - 1) + '"'; }
            continue;
          }
          if (av == null) { s += ' ' + an; continue; }
          if (one) {
            var v = look(one, sc);
            if (v == null || v === false) continue;
            if (v === true) { s += ' ' + an; continue; }
            s += ' ' + an + '="' + esc(v, true) + '"';
          } else s += ' ' + an + '="' + (av.indexOf('{{') < 0 ? av : interp(av, sc, true)) + '"';
        }
        out.push(s + (n.self ? '/>' : '>'));
      }
    }
    return out;
  }
  function render(tree, vals, h) { return gen(tree, vals, h || [], []).join(''); }

  function DCLogic(props) { this.props = props || {}; this.state = {}; }
  DCLogic.prototype.setState = function (u) {
    var s = typeof u === 'function' ? u(this.state) : u;
    this.state = Object.assign({}, this.state, s);
    if (this.__redraw) this.__redraw();
  };

  /* Update the live page in place, so images and scroll position are kept. */
  function morph(from, to) {
    if (from.nodeType !== to.nodeType || from.nodeName !== to.nodeName) { from.parentNode.replaceChild(to.cloneNode(true), from); return; }
    if (from.nodeType === 3 || from.nodeType === 8) { if (from.nodeValue !== to.nodeValue) from.nodeValue = to.nodeValue; return; }
    if (from.nodeType !== 1) return;
    var i, a;
    for (i = from.attributes.length - 1; i >= 0; i--) { a = from.attributes[i]; if (!to.hasAttribute(a.name)) from.removeAttribute(a.name); }
    for (i = 0; i < to.attributes.length; i++) { a = to.attributes[i]; if (from.getAttribute(a.name) !== a.value) from.setAttribute(a.name, a.value); }
    var fc = from.childNodes, tc = to.childNodes;
    for (i = 0; i < tc.length; i++) { if (i < fc.length) morph(fc[i], tc[i]); else from.appendChild(tc[i].cloneNode(true)); }
    while (fc.length > tc.length) from.removeChild(from.lastChild);
  }

  function mount(Component, props, tplId) {
    var root = document.getElementById('dc-root');
    var tree = parse(JSON.parse(document.getElementById(tplId || 'dc-tpl').textContent));
    var inst = new Component(props || {}), handlers = [], queued = false;
    function draw() {
      queued = false;
      var h = [], box = document.createElement('div');
      box.innerHTML = render(tree, inst.renderVals(), h);
      handlers = h;
      morph(root, (function () { var r = root.cloneNode(false); while (box.firstChild) r.appendChild(box.firstChild); return r; })());
    }
    inst.__redraw = function () { if (!queued) { queued = true; (G.requestAnimationFrame || setTimeout)(draw); } };
    root.addEventListener('click', function (e) {
      var el = e.target.closest ? e.target.closest('[data-dc-click]') : null;
      if (!el || !root.contains(el)) return;
      var fn = handlers[+el.getAttribute('data-dc-click')];
      if (fn) fn(e);
    });
    draw();
    if (inst.componentDidMount) inst.componentDidMount();
    G.addEventListener('pagehide', function () { if (inst.componentWillUnmount) inst.componentWillUnmount(); });
    return inst;
  }

  /* "Copy link" share button */
  if (typeof document !== 'undefined') document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('[data-copy-link]') : null;
    if (!a || !navigator.clipboard) return;
    e.preventDefault();
    navigator.clipboard.writeText(a.getAttribute('href')).then(function () {
      var old = a.getAttribute('aria-label'); a.setAttribute('aria-label', 'Link copied'); a.title = 'Link copied';
      setTimeout(function () { a.setAttribute('aria-label', old); a.removeAttribute('title'); }, 2000);
    });
  });

  var api = { parse: parse, render: render, mount: mount, DCLogic: DCLogic };
  G.Moarbes = api;
  G.DCLogic = DCLogic;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
