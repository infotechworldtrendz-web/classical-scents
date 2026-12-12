/* Classical Scents: spray intro. Full version on the first page of a visit and on refresh,
   then a faster one (about a second) on every other page. Not on back/forward.
   For the first page only, set EVERY_PAGE to false.
   The bottle appears as soon as it has loaded, then sprays once the mist and droplets are ready.
   With animations turned off on the device: a still logo fades in and out instead (first page and refresh only).
   Off with data saver. To remove it, delete the intro.js script line from the pages. */
(function () {
  var d = document, root = d.documentElement, net = navigator.connection || {};
  var EVERY_PAGE = true, quick = false;
  var nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
  try { quick = !!sessionStorage.getItem('cs_intro') && !(nav && nav.type === 'reload'); } catch (e) { return; }
  if (quick && (!EVERY_PAGE || (nav && nav.type === 'back_forward'))) return;
  var WAIT = quick ? 900 : 2500; // longest time (ms) the page may stay covered while the images load
  if (net.saveData || /2g/.test(net.effectiveType || '')) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { if (!quick) fade(); return; }

  var css = d.createElement('style');
  css.textContent =
    '.ci,.ci i{position:fixed;inset:0;display:block}.ci{z-index:9999;overflow:hidden;cursor:pointer}' +
    '.ci-k{background:radial-gradient(circle at 50% 46%,#4a3618 0,#1a140b 38%,#0b0b0b 72%)}' +
    '.ci-g{-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);background:rgba(20,16,10,.3);opacity:0}' +
    '.ci-d{background:center/cover no-repeat;opacity:0}' +
    '.ci-b{position:absolute;left:50%;top:52%;height:min(64vh,118vw);aspect-ratio:409/760;transform:translate(-50%,-50%)}' +
    '.ci-b img{display:block;width:100%;height:100%;animation:ciIn .35s cubic-bezier(.22,1,.36,1) both}' +
    '.ci .ci-m{position:absolute;inset:auto;left:50%;top:3.3%;width:60vmax;height:60vmax;margin:-30vmax 0 0 -30vmax;background:center/contain no-repeat;opacity:0}' +
    '.ci.go .ci-b img{animation:ciB .55s ease-in-out both}' +
    '.ci.go .ci-m{animation:ciM .7s .06s cubic-bezier(.16,.8,.4,1) both}' +
    '.ci.go .ci-m+.ci-m{animation-delay:.14s;rotate:70deg}' +
    '.ci.go .ci-k{animation:ciOut .32s .36s ease-in both}' +
    '.ci.go .ci-g{animation:ciG 1s .32s ease-in-out both}' +
    '.ci.go .ci-d{animation:ciD 1.1s .28s ease-in-out both}' +
    '@keyframes ciIn{from{opacity:0;transform:scale(.93)}}' +
    '@keyframes ciB{18%{transform:translateY(.8%)}33%{transform:none}64%{opacity:1}100%{opacity:0;transform:scale(1.06)}}' +
    '@keyframes ciM{0%{opacity:0;transform:scale(.03)}18%{opacity:1}55%{opacity:.95}100%{opacity:0;transform:scale(3.4)}}' +
    '@keyframes ciOut{to{opacity:0}}' +
    '@keyframes ciG{0%{opacity:0}12%,40%{opacity:1}100%{opacity:0}}' +
    '@keyframes ciD{0%{opacity:0;transform:scale(1.05)}16%,50%{opacity:1;transform:none}100%{opacity:0;transform:translateY(1.5%)}}';
  root.appendChild(css);

  var el = d.createElement('div'), done = false, late;
  el.className = 'ci';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<i class="ci-g"></i><i class="ci-k"></i><div class="ci-b"><i class="ci-m"></i><i class="ci-m"></i></div><i class="ci-d"></i>';
  root.appendChild(el);

  function seen() { try { sessionStorage.setItem('cs_intro', '1'); } catch (e) { } }
  function end() {
    if (done) return;
    done = true;
    clearTimeout(late);
    el.remove(); css.remove();
    d.removeEventListener('keydown', skip);
  }
  function skip() { seen(); end(); }
  el.addEventListener('click', skip);
  d.addEventListener('keydown', skip);
  el.addEventListener('animationend', function (e) { if (e.animationName === 'ciD') end(); });

  function load(name) {
    var i = new Image();
    i.alt = ''; i.fetchPriority = 'high'; i.src = 'images/intro-' + name + '.webp';
    return i.decode().then(function () { return i; });
  }
  var bottle = load('bottle'), rest = Promise.all([load('mist'), load('drops')]);

  bottle.catch(end); rest.catch(end);

  function start() {
    late = setTimeout(end, WAIT); // too slow: show the page, and try again on the next one
    bottle.then(function (img) {
      if (done) return;
      var box = el.querySelector('.ci-b');
      box.insertBefore(img, box.firstChild);
      return Promise.all([rest, new Promise(function (r) { setTimeout(r, quick ? 180 : 350); })]).then(function (r) {
        if (done) return;
        clearTimeout(late);
        el.querySelectorAll('.ci-m').forEach(function (m) { m.style.backgroundImage = 'url(' + r[0][0].src + ')'; });
        el.querySelector('.ci-d').style.backgroundImage = 'url(' + r[0][1].src + ')';
        el.className = 'ci go';
        if (quick && el.getAnimations) el.getAnimations({ subtree: true }).forEach(function (a) { a.playbackRate = 1.7; });
        seen();
        late = setTimeout(end, 4000); // safety net: the page can never stay covered
      });
    }).catch(end);
  }
  // opened in a background tab: wait until the visitor actually looks at it
  if (!d.hidden) start();
  else d.addEventListener('visibilitychange', function f() { if (!d.hidden) { d.removeEventListener('visibilitychange', f); start(); } });
// Calm version for devices that ask for less motion: opacity only, nothing moves.
  function fade() {
    var st = d.createElement('style'), box = d.createElement('div'), gone = false;
    st.textContent = '.cf{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;cursor:pointer;background:radial-gradient(circle at 50% 46%,#2a2012 0,#0b0b0b 70%)}' +
      '.cf img{width:min(64vw,380px);height:auto;opacity:0}';
    box.className = 'cf'; box.setAttribute('aria-hidden', 'true');
    root.appendChild(st); root.appendChild(box);
    function close() { if (gone) return; gone = true; st.remove(); box.remove(); d.removeEventListener('keydown', close); }
    box.addEventListener('click', close); d.addEventListener('keydown', close);
    var t = setTimeout(close, 2500), img = new Image();
    img.alt = ''; img.src = 'images/logo.svg';
    img.decode().then(function () {
      if (gone) return;
      clearTimeout(t); box.appendChild(img);
      if (!img.animate) return close();
      img.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: 'ease', fill: 'forwards' });
      box.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, delay: 1100, easing: 'ease', fill: 'forwards' }).onfinish = close;
      try { sessionStorage.setItem('cs_intro', '1'); } catch (e) { }
      setTimeout(close, 3000); // safety net
    }, close);
  }
})();
