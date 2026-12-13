import {LanyardPhysics} from './lanyard-physics.mjs';

const host = document.querySelector('.lanyard-scene');
if (host) {
  const card = host.querySelector('.lanyard-card');
  const svg = host.querySelector('svg');
  const paths = [...svg.querySelectorAll('path')];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let physics, frame = 0, last = 0, accumulator = 0, visible = true;
  let drop = 0, dropVelocity = 0, entered = false, drag = null, suppressClick = false;
  let hoverX = 0, hoverY = 0;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  function paint() {
    const points = physics.points.map((p, i) => ({x: p.x, y: p.y + drop * i / 9}));
    let d = `M${points[0].x},${points[0].y}`;
    for (let i = 1; i < points.length - 1; i++) {
      const p = points[i], next = points[i + 1];
      d += ` Q${p.x},${p.y} ${(p.x + next.x) / 2},${(p.y + next.y) / 2}`;
    }
    const end = points[9];
    d += ` T${end.x},${end.y}`;
    paths.forEach(path => path.setAttribute('d', d));
    card.style.left = `${end.x}px`;
    card.style.top = `${end.y + 26}px`;
    card.style.transform = `translateX(-50%) rotateZ(${physics.angle}rad) rotateY(${hoverX}deg) rotateX(${hoverY}deg)`;
  }
  function request() {
    if (!frame && visible && !document.hidden && !motion.matches) frame = requestAnimationFrame(tick);
  }
  function tick(now) {
    frame = 0;
    const dt = last ? Math.min((now - last) / 1000, .04) : 1 / 60;
    last = now; accumulator += dt;
    while (accumulator >= 1 / 120) {
      physics.step();
      dropVelocity += (-drop * 34 - dropVelocity * 8) / 120;
      drop += dropVelocity / 120;
      accumulator -= 1 / 120;
    }
    paint(); request();
  }
  function resize() {
    if (drag) finish();
    physics = new LanyardPhysics(host.clientWidth, host.clientHeight);
    const mobile = matchMedia('(max-width: 700px)').matches;
    // Mobile has a dedicated scene height: preserve a readable badge width.
    const cardWidth = mobile
      ? Math.max(210, Math.min(230, host.clientWidth * .6))
      : Math.max(180, Math.min(280, host.clientWidth * .6, (host.clientHeight - physics.length - 64) / 1.5));
    host.style.setProperty('--lanyard-card-width', `${cardWidth}px`);
    svg.setAttribute('viewBox', `0 0 ${host.clientWidth} ${host.clientHeight}`);
    if (!entered) {drop = motion.matches ? 0 : -host.clientHeight; entered = true;}
    paint(); last = 0; request();
  }
  function finish(event) {
    if (!drag || event && event.pointerId !== drag.id) return;
    const current = drag;
    physics.release(event?.type === 'pointerup' && event.timeStamp - current.time < 100 ? current.vx : 0,
      event?.type === 'pointerup' && event.timeStamp - current.time < 100 ? current.vy : 0);
    suppressClick = current.moved;
    drag = null; host.classList.remove('is-dragging');
    if (card.hasPointerCapture(current.id)) card.releasePointerCapture(current.id);
    if (motion.matches) {physics.reset(); paint();} else request();
  }
  card.addEventListener('pointerdown', event => {
    if (event.button !== 0 || drag) return;
    suppressClick = false;
    const rect = host.getBoundingClientRect(), end = physics.points[9];
    drop = 0; dropVelocity = 0;
    drag = {id: event.pointerId, x: event.clientX, y: event.clientY, time: event.timeStamp, vx: 0, vy: 0, moved: false,
      offsetX: event.clientX - rect.left - end.x, offsetY: event.clientY - rect.top - end.y};
    card.setPointerCapture(event.pointerId); host.classList.add('is-dragging');
  });
  card.addEventListener('pointermove', event => {
    if (!drag || drag.id !== event.pointerId) return;
    const rect = host.getBoundingClientRect(), elapsed = Math.max(.008, (event.timeStamp - drag.time) / 1000);
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
    drag.vx = dx / elapsed; drag.vy = dy / elapsed;
    if (Math.hypot(dx, dy) > 2) drag.moved = true;
    physics.move(event.clientX - rect.left - drag.offsetX, event.clientY - rect.top - drag.offsetY);
    drag.x = event.clientX; drag.y = event.clientY; drag.time = event.timeStamp;
    paint(); request();
  });
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) card.addEventListener(event, finish);
  card.addEventListener('dragstart', event => event.preventDefault());
  card.addEventListener('click', () => {
    if (suppressClick) {suppressClick = false; return;}
    if (!motion.matches) {physics.nudge(); request();}
  });
  card.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home'].includes(event.key)) return;
    event.preventDefault(); drop = 0; dropVelocity = 0;
    if (event.key === 'Home' || motion.matches) physics.reset();
    else physics.nudge(['ArrowLeft', 'ArrowDown'].includes(event.key) ? -1 : 1);
    paint(); request();
  });
  card.addEventListener('pointerenter', () => {host.classList.add('is-hovered');});
  card.addEventListener('pointerleave', () => {hoverX = 0; hoverY = 0; host.classList.remove('is-hovered'); paint();});
  host.addEventListener('pointermove', event => {
    if (drag || motion.matches || event.pointerType === 'touch') return;
    const rect = card.getBoundingClientRect();
    hoverX = clamp((event.clientX - rect.left - rect.width / 2) / rect.width * 10, -6, 6);
    hoverY = clamp(-(event.clientY - rect.top - rect.height / 2) / rect.height * 7, -4, 4);
    paint();
  });
  function stop() {cancelAnimationFrame(frame); frame = 0; last = 0; accumulator = 0;}
  motion.addEventListener('change', () => {stop(); finish(); drop = 0; dropVelocity = 0; physics.reset(); paint(); request();});
  document.addEventListener('visibilitychange', () => {if (document.hidden) {finish(); stop();} else request();});
  new IntersectionObserver(([entry]) => {visible = entry.isIntersecting; if (visible) request(); else {finish(); stop();}}, {rootMargin: '100px'}).observe(host);
  new ResizeObserver(resize).observe(host);
  resize();
  document.fonts.ready.then(resize);
  host.classList.add('lanyard-ready');
}
