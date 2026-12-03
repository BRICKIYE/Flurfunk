/*
 * Flurfunk – kleine Laufzeit für die Mockup-Screens
 * ------------------------------------------------
 * Jeder Screen besteht aus einem <template id="screen"> mit Platzhaltern
 * und einer Klasse `Component extends DCLogic`, die über renderVals()
 * die Werte liefert. Unterstützt werden:
 *   {{ pfad }}              Text- und Attribut-Platzhalter
 *   <sc-for list="{{x}}" as="item">   Schleifen ($index verfügbar)
 *   <sc-if value="{{x}}">             Bedingungen
 *   onClick / onChange="{{ fn }}"     Event-Handler
 *   this.state / this.setState()      Zustand, danach neu rendern
 * Keine Abhängigkeiten, läuft direkt im Browser.
 */
(function () {
  'use strict';

  class DCLogic {
    constructor(props) {
      this.props = props || {};
      this.state = {};
    }
    setState(patch) {
      this.state = Object.assign({}, this.state, typeof patch === 'function' ? patch(this.state) : patch);
      if (this.__render) this.__render();
    }
    forceUpdate() { if (this.__render) this.__render(); }
    renderVals() { return {}; }
  }

  const HOLE = /\{\{\s*([^}]+?)\s*\}\}/g;
  const WHOLE = /^\s*\{\{\s*([^}]+?)\s*\}\}\s*$/;

  function lookup(path, scope) {
    path = path.trim();
    if (path === 'true') return true;
    if (path === 'false') return false;
    if (path === 'null') return null;
    if (/^-?\d+(\.\d+)?$/.test(path)) return Number(path);
    if (/^(['"]).*\1$/.test(path)) return path.slice(1, -1);
    const parts = path.split('.');
    let cur = scope;
    for (const p of parts) {
      if (cur == null) return undefined;
      cur = cur[p];
    }
    return cur;
  }

  function interpolate(str, scope) {
    return str.replace(HOLE, (_, p) => {
      const v = lookup(p, scope);
      return v == null ? '' : String(v);
    });
  }

  const EVENT_MAP = { change: 'input' };

  function renderNodes(nodes, scope, parent) {
    nodes.forEach((n) => renderNode(n, scope, parent));
  }

  function renderNode(node, scope, parent) {
    if (node.nodeType === Node.TEXT_NODE) {
      parent.appendChild(document.createTextNode(interpolate(node.nodeValue, scope)));
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;

    const tag = node.tagName.toLowerCase();

    if (tag === 'sc-for') {
      const m = (node.getAttribute('list') || '').match(WHOLE);
      const list = m ? lookup(m[1], scope) : [];
      const as = node.getAttribute('as') || 'item';
      (list || []).forEach((item, i) => {
        const child = Object.create(scope);
        child[as] = item;
        child.$index = i;
        renderNodes(Array.from(node.childNodes), child, parent);
      });
      return;
    }

    if (tag === 'sc-if') {
      const m = (node.getAttribute('value') || '').match(WHOLE);
      const v = m ? lookup(m[1], scope) : false;
      if (v) renderNodes(Array.from(node.childNodes), scope, parent);
      return;
    }

    const el = node.namespaceURI === 'http://www.w3.org/2000/svg'
      ? document.createElementNS(node.namespaceURI, node.tagName)
      : document.createElement(node.tagName);

    for (const attr of Array.from(node.attributes)) {
      const name = attr.name;
      const raw = attr.value;
      if (name.startsWith('hint-')) continue;
      const whole = raw.match(WHOLE);

      if (/^on[a-z]+$/i.test(name) && whole) {
        const fn = lookup(whole[1], scope);
        const ev = name.slice(2).toLowerCase();
        if (typeof fn === 'function') el.addEventListener(EVENT_MAP[ev] || ev, fn);
        continue;
      }
      if (name === 'value' && whole && (tag === 'input' || tag === 'textarea')) {
        const v = lookup(whole[1], scope);
        el.value = v == null ? '' : v;
        continue;
      }
      el.setAttribute(name, raw.indexOf('{{') >= 0 ? interpolate(raw, scope) : raw);
    }

    const kids = tag === 'template' ? Array.from(node.content.childNodes) : Array.from(node.childNodes);
    renderNodes(kids, scope, el);
    parent.appendChild(el);
  }

  function mount(Component, opts) {
    opts = opts || {};
    const tpl = document.getElementById(opts.template || 'screen');
    const root = document.getElementById(opts.root || 'app');
    const inst = new Component(opts.props || {});

    inst.__render = function () {
      // Fokus und Cursor merken (z. B. beim Tippen im Chat)
      const active = document.activeElement;
      const focusId = active && root.contains(active) ? active.id : null;
      const sel = focusId && 'selectionStart' in active ? [active.selectionStart, active.selectionEnd] : null;

      const frag = document.createDocumentFragment();
      renderNodes(Array.from(tpl.content.childNodes), inst.renderVals() || {}, frag);
      root.replaceChildren(frag);

      if (focusId) {
        const again = document.getElementById(focusId);
        if (again) {
          again.focus();
          if (sel && again.setSelectionRange) again.setSelectionRange(sel[0], sel[1]);
        }
      }
    };

    inst.__render();
    if (typeof inst.componentDidMount === 'function') inst.componentDidMount();
    return inst;
  }

  window.DCLogic = DCLogic;
  window.Flurfunk = { mount };
})();
