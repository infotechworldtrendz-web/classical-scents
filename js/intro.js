/* Classical Scents: spray intro. Plays once per visit while the page loads behind it.
   Skipped for reduced motion, data saver, slow connections, or if its images are late.
   To turn it off, remove the intro.js script line from the pages. */
(function () {
  var d = document, root = d.documentElement, net = navigator.connection || {};
  var WAIT = 1000; // longest time (ms) to wait for the images before skipping
  try {
    if (sessionStorage.getItem('cs_intro')) return;
    sessionStorage.setItem('cs_intro', '1');
  } catch (e) { return; }
  if (d.hidden || net.saveData || /2g|3g/.test(net.effectiveType || '') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var css = d.createElement('style');
  css.textContent =
    '.ci,.ci i{position:fixed;inset:0;display:block}.ci{z-index:9999;overflow:hidden;cursor:pointer}' +
    '.ci-k{background:radial-gradient(circle at 50% 46%,#4a3618 0,#1a140b 38%,#0b0b0b 72%)}' +
    '.ci-g{-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);background:rgba(20,16,10,.3);opacity:0}' +
    '.ci-d{background:center/cover no-repeat url(images/intro-drops.webp);opacity:0}' +
    '.ci-b{position:absolute;left:50%;top:52%;height:min(64vh,118vw);aspect-ratio:409/760;transform:translate(-50%,-50%)}' +
    '.ci-b img{display:block;width:100%;height:100%;opacity:0}' +
    '.ci .ci-m{position:absolute;inset:auto;left:50%;top:3.3%;width:60vmax;height:60vmax;margin:-30vmax 0 0 -30vmax;background:center/contain no-repeat url(images/intro-mist.webp);opacity:0}' +
    '.ci.go .ci-b img{animation:ciB .82s cubic-bezier(.22,1,.36,1) both}' +
    '.ci.go .ci-m{animation:ciM .7s .34s cubic-bezier(.16,.8,.4,1) both}' +
    '.ci.go .ci-m+.ci-m{animation-delay:.42s;rotate:70deg}' +
    '.ci.go .ci-k{animation:ciOut .32s .64s ease-in both}' +
    '.ci.go .ci-g{animation:ciG .95s .6s ease-in-out both}' +
    '.ci.go .ci-d{animation:ciD 1.02s .56s ease-in-out both}' +
    '@keyframes ciB{0%{opacity:0;transform:scale(.93)}30%,42%{opacity:1;transform:none}48%{transform:translateY(.8%)}56%{transform:none}78%{opacity:1}100%{opacity:0;transform:scale(1.06)}}' +
    '@keyframes ciM{0%{opacity:0;transform:scale(.03)}18%{opacity:1}55%{opacity:.95}100%{opacity:0;transform:scale(3.4)}}' +
    '@keyframes ciOut{to{opacity:0}}' +
    '@keyframes ciG{0%{opacity:0}12%,40%{opacity:1}100%{opacity:0}}' +
    '@keyframes ciD{0%{opacity:0;transform:scale(1.05)}16%,50%{opacity:1;transform:none}100%{opacity:0;transform:translateY(1.5%)}}';
  root.appendChild(css);

  var el = d.createElement('div');
  el.className = 'ci';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<i class="ci-k"></i>';
  root.appendChild(el);

  var done = false, imgs = [];
  function end() {
    if (done) return;
    done = true;
    el.remove(); css.remove();
    if (el.className === 'ci') imgs.forEach(function (i) { i.src = ''; }); // skipped: cancel the downloads
    d.removeEventListener('keydown', end);
  }
  el.addEventListener('click', end);
  d.addEventListener('keydown', end);
  el.addEventListener('animationend', function (e) { if (e.animationName === 'ciD') end(); });

  var late = setTimeout(end, WAIT);
  Promise.all(['bottle', 'mist', 'drops'].map(function (n) {
    var i = new Image(); i.fetchPriority = 'low'; i.src = 'images/intro-' + n + '.webp'; imgs.push(i); return i.decode();
  })).then(function () {
    if (done) return;
    clearTimeout(late);
    el.innerHTML = '<i class="ci-g"></i><i class="ci-k"></i><div class="ci-b"><i class="ci-m"></i><i class="ci-m"></i></div><i class="ci-d"></i>';
    imgs[0].alt = ''; el.children[2].insertBefore(imgs[0], el.children[2].firstChild);
    el.className = 'ci go';
    setTimeout(end, 5000); // safety net: the page can never stay covered
  }, end);
})();
