(() => {
  const badge = document.getElementById('badge').content.querySelector('svg');
  const ODYSSEY_EMBLEM_SVG = new XMLSerializer().serializeToString(badge);
  const EMBLEM_DATA_URL = `data:image/svg+xml;utf8,${encodeURIComponent(ODYSSEY_EMBLEM_SVG)}`;
  const POP = { SCALE: 0.62, TILT: -76 };
  const UNROLL = { FOLD: 1, FOLD_AT: 0.31, CREASE: 0.09, BEND: 1.82, WAVE: 0.34, FREQ: 1.95 };

  function create64SliceEmblem(hostEl, imgUrl) {
    hostEl.innerHTML = "";
    const SLICES = 64;
    const pose = {
      scale: POP.SCALE, rotX: POP.TILT, y: 0, alpha: 0,
      bend: UNROLL.BEND, fold: UNROLL.FOLD, wave: UNROLL.WAVE, phase: 0, sheen: 0
    };
    const root = document.createElement("div");
    root.className = "preloader-sticker";
    root.style.opacity = "0";

    const cols = [], inks = [], sheens = [], backs = [], frontVis = [];
    for (let i = 0; i < SLICES; i++) {
      const col = document.createElement("div");
      col.className = "preloader-col";

      const ink = document.createElement("div");
      ink.className = "preloader-ink";
      ink.style.backgroundImage = `url("${imgUrl}")`;

      const sheen = document.createElement("div");
      sheen.className = "preloader-sheen";
      sheen.style.backgroundImage = "linear-gradient(118deg, rgba(255,255,255,0) 20%, rgba(255,255,255,0.24) 50%, rgba(255,255,255,0) 80%)";
      sheen.style.webkitMaskImage = sheen.style.maskImage = `url("${imgUrl}")`;

      const back = document.createElement("div");
      back.className = "preloader-back";
      back.style.background = "#fff";
      back.style.opacity = "0";
      back.style.webkitMaskImage = back.style.maskImage = `url("${imgUrl}")`;

      col.append(ink, sheen, back);
      root.append(col);
      cols.push(col); inks.push(ink); sheens.push(sheen); backs.push(back); frontVis.push(true);
    }
    hostEl.append(root);

    let w = 0, h = 0, sliceW = 0;
    const layout = () => {
      w = hostEl.clientWidth;
      if (!w) return;
      h = (128 * w) / 200;
      sliceW = w / SLICES;
      hostEl.style.perspective = `${6.6 * w}px`;
      root.style.transformOrigin = "50% 25%";
      const bgSize = `${w}px ${h}px`;
      for (let i = 0; i < SLICES; i++) {
        const pos = `${-(i * sliceW)}px 0`;
        cols[i].style.left = `${i * sliceW}px`;
        cols[i].style.width = `${sliceW + 1.3}px`;
        cols[i].style.height = `${h}px`;
        inks[i].style.backgroundSize = bgSize;
        inks[i].style.backgroundPosition = pos;
        sheens[i].style.backgroundSize = bgSize;
        sheens[i].style.webkitMaskSize = sheens[i].style.maskSize = bgSize;
        sheens[i].style.webkitMaskPosition = sheens[i].style.maskPosition = pos;
        backs[i].style.webkitMaskSize = backs[i].style.maskSize = bgSize;
        backs[i].style.webkitMaskPosition = backs[i].style.maskPosition = pos;
      }
    };
    layout();
    const ro = new ResizeObserver(layout);
    ro.observe(hostEl);

    const angles = new Float64Array(SLICES);
    const midX = new Float64Array(SLICES);
    const midZ = new Float64Array(SLICES);

    const draw = () => {
      if (!w) return;
      root.style.opacity = String(pose.alpha);
      root.style.transform = `translate3d(0, ${pose.y.toFixed(2)}px, 0) rotateX(${pose.rotX.toFixed(2)}deg) scale(${pose.scale.toFixed(4)})`;

      let accX = 0, accZ = 0;
      for (let s = 0; s < SLICES; s++) {
        const r = (s + 0.5) / SLICES;
        let c = (r - (UNROLL.FOLD_AT - UNROLL.CREASE)) / (2 * UNROLL.CREASE);
        c = c < 0 ? 0 : c > 1 ? 1 : c;
        c = c * c * (3 - 2 * c);

        const theta = pose.bend * (r - 0.5) + pose.fold * c + pose.wave * Math.sin(2 * Math.PI * (UNROLL.FREQ * r - pose.phase));
        const ca = Math.cos(theta), sa = Math.sin(theta);
        angles[s] = theta;
        midX[s] = accX + (ca * sliceW) / 2;
        midZ[s] = accZ + (sa * sliceW) / 2;
        accX += ca * sliceW;
        accZ += sa * sliceW;
      }

      const offX = (w - accX) / 2;
      const centerZ = midZ[32];
      for (let s = 0; s < SLICES; s++) {
        const dx = midX[s] + offX - (s * sliceW + sliceW / 2);
        const dz = midZ[s] - centerZ;
        cols[s].style.transform = `translate3d(${dx.toFixed(2)}px, 0, ${dz.toFixed(2)}px) rotateY(${((-180 * angles[s]) / Math.PI).toFixed(2)}deg)`;

        const ca = Math.cos(angles[s]);
        inks[s].style.filter = `brightness(${Math.max(0.22, 1 - 0.46 * (1 - ca)).toFixed(3)})`;
        const isFront = ca >= 0;
        if (frontVis[s] !== isFront) {
          frontVis[s] = isFront;
          inks[s].style.opacity = sheens[s].style.opacity = isFront ? "1" : "0";
          backs[s].style.opacity = isFront ? "0" : "1";
        }
        if (!isFront) backs[s].style.filter = `brightness(${Math.max(0.22, -ca).toFixed(3)})`;
        sheens[s].style.backgroundPosition = `${(-(s * sliceW) + (2 * pose.sheen - 1) * w).toFixed(2)}px 0`;
      }
    };

    return { pose, draw, destroy: () => { ro.disconnect(); root.remove(); } };
  }

  function goldenRatioSchedule(elements, { at, step, spread, duration, drag }) {
    let cursor = at;
    return elements.map((el, idx) => {
      if (idx > 0) {
        const jitter = (((0.6180339887 * idx) % 1) * 2 - 1) * spread;
        cursor += step * (1 + jitter);
      }
      return { el, at: cursor, duration: duration * (1 + idx * drag) };
    });
  }

  const curtain = document.querySelector('.site-preloader');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const skip = document.getElementById('skipIntro');
  let finish = () => {};

  function play() {
    if (reduce.matches || !curtain.hidden) return;
    curtain.hidden = false;
    curtain.removeAttribute('aria-hidden');
    let emblem, frame, timeout;
    const animations = [];
    finish = () => {
      clearTimeout(timeout);
      cancelAnimationFrame(frame);
      animations.forEach(a => a.cancel());
      emblem?.destroy();
      curtain.hidden = true;
      curtain.setAttribute('aria-hidden','true');
      finish = () => {};
    };
    timeout = setTimeout(finish, 3000);
    const host = curtain.querySelector('.preloader-mark');
    emblem = create64SliceEmblem(host, EMBLEM_DATA_URL);
    const {pose,draw} = emblem;
    const clamp = t => Math.max(0,Math.min(1,t));
    const smooth = t => (1-Math.cos(Math.PI*clamp(t)))/2;
    const start = document.timeline.currentTime ?? performance.now();
    function tick(now) {
      const t = Math.max(0,now-start);
      const u = clamp(t/680)-1;
      const spring = 1 + 2.5*u*u*u + 1.5*u*u;
      const fold = smooth((t-125)/520);
      pose.alpha = clamp(t/140);
      pose.scale = POP.SCALE + (1-POP.SCALE)*spring;
      pose.rotX = POP.TILT*(1-spring);
      pose.y = 16*(1-clamp(t/490))**3;
      pose.fold = 1-fold;
      pose.bend = UNROLL.BEND*(1-1.38*fold+.38*smooth((t-645)/295));
      pose.wave = UNROLL.WAVE*(1-clamp(t/945))**2;
      pose.phase = t/2500;
      pose.sheen = smooth((t-130)/830);
      draw();
      if(t<950) frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
    animations.push(curtain.querySelector('.signature').animate(
      [{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'translateY(0)'}],
      {delay:310,duration:400,easing:'ease-out',fill:'both'}));
    // All ornament paths are inline. Keep a single clock for the five curtains.
    const hero = document.querySelector('.crest');
    const layers = [...curtain.querySelectorAll('.arc-cut')].reverse();
    const schedule = goldenRatioSchedule(layers,{at:1040,step:53,spread:.22,duration:675,drag:.012});
    for (const {el,at,duration} of schedule) {
      animations.push(el.animate([{transform:'translateY(0)'},{transform:'translateY(-101%)'}],
        {duration,delay:at,easing:'cubic-bezier(.72,0,.18,1)',fill:'forwards'}));
    }
    animations.at(-1).onfinish = finish;
    const tail=schedule.at(-1);
    for(const [el,phase] of [[hero,.33],[document.querySelector('.wordmark'),.55]]){
      animations.push(el.animate([{opacity:.76},{opacity:1}],{
        delay:tail.at+phase*tail.duration,duration:tail.duration*(1-phase),easing:'ease-out',fill:'backwards'
      }));
    }
    animations.push(skip.animate([{opacity:1},{opacity:0}],{duration:120,delay:990,fill:'forwards'}));
  }
  document.addEventListener('click',e=>{
    if (!curtain.hidden && curtain.contains(e.target)) finish();
    else if (e.target.closest('#replayIntro')) play();
  });
  document.addEventListener('keydown',()=>finish(),true);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)finish()});
  window.addEventListener('pagehide',()=>finish());
  reduce.addEventListener('change',()=>finish());
  let seen = false;
  try {
    seen = sessionStorage.getItem('odyssey-intro') === '1';
    sessionStorage.setItem('odyssey-intro','1');
  } catch {}
  if (!seen || performance.getEntriesByType('navigation')[0]?.type === 'reload') play();
})();
