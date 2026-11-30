// ==UserScript==
// @name         酷澎三折（自動更新版）
// @namespace    https://github.com/JJptt1980/coupang-30pct
// @version      1.0.0
// @description  每次打開酷澎都從 GitHub 抓最新版的「酷澎只留三折以下」來跑，不用再手動換檔（iPhone Safari 的 Userscripts App 不會自動更新腳本）
// @match        *://www.tw.coupang.com/search*
// @match        *://www.tw.coupang.com/categories/*
// @match        *://tw.coupang.com/search*
// @match        *://tw.coupang.com/categories/*
// @run-at       document-idle
// @grant        GM.xmlHttpRequest
// @grant        GM_xmlhttpRequest
// @grant        GM.openInTab
// @grant        GM_openInTab
// @grant        GM_notification
// @connect      raw.githubusercontent.com
// @connect      ntfy.sh
// ==/UserScript==

(() => {
  if (window.__cp30loader) return;
  window.__cp30loader = 1;
  const SRC = 'https://raw.githubusercontent.com/JJptt1980/coupang-30pct/main/coupang-30pct.user.js';
  const CACHE = 'cp30code';   // 上次抓到的版本：連不上 GitHub 時先用它
  const gm = typeof GM !== 'undefined' ? GM : undefined;
  const gx = typeof GM_xmlhttpRequest !== 'undefined' ? GM_xmlhttpRequest : undefined;
  const go = typeof GM_openInTab !== 'undefined' ? GM_openInTab : undefined;
  const gn = typeof GM_notification !== 'undefined' ? GM_notification : undefined;
  const run = code => {
    try {
      new Function('GM', 'GM_xmlhttpRequest', 'GM_openInTab', 'GM_notification', code)(gm, gx, go, gn);
    } catch (e) {
      if (!(e instanceof EvalError) && !/unsafe-eval|Content Security/i.test(String(e))) { console.error('[酷澎自動更新版]', e); return; }
      // 這個環境不准用 new Function：改放進網頁自己跑（同步改走 fetch，ntfy.sh 允許）
      const s = document.createElement('script'); s.textContent = code; (document.head || document.documentElement).appendChild(s); s.remove();
    }
  };
  const fetchCode = cb => {
    const url = SRC + '?t=' + Math.floor(Date.now() / 300000);   // 5 分鐘內用同一個網址，之後一定抓新的
    const req = gm && gm.xmlHttpRequest ? gm.xmlHttpRequest.bind(gm) : gx;
    const ok = t => t && t.includes('==UserScript==') ? t : null;
    if (req) req({ method: 'GET', url, timeout: 8000, onload: r => cb(r.status === 200 ? ok(r.responseText) : null), onerror: () => cb(null), ontimeout: () => cb(null) });
    else fetch(url).then(r => r.ok ? r.text() : null).then(t => cb(ok(t)), () => cb(null));
  };
  let cached = null;
  try { cached = localStorage.getItem(CACHE); } catch (e) {}
  fetchCode(code => {
    if (code) { try { localStorage.setItem(CACHE, code); } catch (e) {} run(code); }
    else if (cached) run(cached);
    else console.error('[酷澎自動更新版] 抓不到腳本，也沒有上次的版本');
  });
})();
