export class LanyardPhysics {
  constructor(width, height) { this.resize(width, height); }
  resize(width, height) {
    this.width = width; this.height = height;
    this.length = Math.min(height * .29, 200);
    this.anchor = {x: width * .5, y: 0};
    this.reset();
  }
  reset() {
    this.points = Array.from({length: 10}, (_, i) => ({x: this.anchor.x + Math.sin(i / 9 * Math.PI) * 12, y: this.length * i / 9, px: this.anchor.x, py: this.length * i / 9}));
    this.angle = 0; this.spin = 0; this.drag = null;
  }
  constrain() {
    const segment = this.length / 9;
    for (let pass = 0; pass < 24; pass++) {
      this.points[0].x = this.anchor.x; this.points[0].y = this.anchor.y;
      if (this.drag) Object.assign(this.points[9], this.drag);
      for (let i = 0; i < 9; i++) {
        const a = this.points[i], b = this.points[i + 1];
        const dx = b.x - a.x, dy = b.y - a.y;
        const distance = Math.hypot(dx, dy) || .001;
        const correction = (distance - segment) / distance;
        const wa = i === 0 ? 0 : 1, wb = i === 8 ? (this.drag ? 0 : .18) : 1;
        const total = wa + wb || 1;
        a.x += dx * correction * wa / total; a.y += dy * correction * wa / total;
        b.x -= dx * correction * wb / total; b.y -= dy * correction * wb / total;
      }
    }
    this.points[0].x = this.anchor.x; this.points[0].y = this.anchor.y;
  }
  move(x, y) {
    const dx = x - this.anchor.x, dy = Math.max(12, y);
    const scale = Math.min(1, this.length * .98 / Math.hypot(dx, dy));
    this.drag = {x: this.anchor.x + dx * scale, y: dy * scale};
    this.constrain();
  }
  release(vx = 0, vy = 0) {
    this.drag = null;
    const end = this.points[9];
    end.px = end.x - Math.max(-700, Math.min(700, vx)) / 120;
    end.py = end.y - Math.max(-700, Math.min(700, vy)) / 120;
  }
  nudge(direction = 1) {this.points[9].px -= direction * 3; this.spin += direction * .6;}
  step(dt = 1 / 120) {
    for (let i = 1; i < this.points.length; i++) {
      const point = this.points[i];
      const vx = (point.x - point.px) * .991, vy = (point.y - point.py) * .991;
      point.px = point.x; point.py = point.y;
      point.x += vx; point.y += vy + 1300 * dt * dt;
    }
    this.constrain();
    const end = this.points[9], previous = this.points[7];
    const target = Math.max(-.65, Math.min(.65, -Math.atan2(end.x - previous.x, end.y - previous.y) * .65));
    this.spin += ((target - this.angle) * 32 - this.spin * 5) * dt;
    this.angle += this.spin * dt;
  }
}
