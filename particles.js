// js/particles.js

class ParticleSystem {
    constructor() {
        this.particles = [];
    }

    emit(x, y, color, count = 10, speed = 5) {
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const velocity = Math.random() * speed;
            this.particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * velocity,
                vy: Math.sin(angle) * velocity,
                life: 1.0,
                color: color,
                size: Math.random() * 6 + 2
            });
        }
    }

    emitFeathers(x, y, color) {
        this.emit(x, y, color, 15, 3);
    }

    emitWood(x, y) {
        this.emit(x, y, '#8B4513', 8, 4); // SaddleBrown
    }

    emitIce(x, y) {
        this.emit(x, y, '#E0FFFF', 12, 6); // LightCyan
    }

    emitStone(x, y) {
        this.emit(x, y, '#808080', 10, 3); // Gray
    }

    emitPoof(x, y) {
        this.emit(x, y, '#FFFFFF', 20, 2); // White clouds
    }

    update() {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            let p = this.particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.1; // gravity for particles
            p.life -= 0.02; // fade out
            
            if (p.life <= 0) {
                this.particles.splice(i, 1);
            }
        }
    }

    render(ctx) {
        for (let p of this.particles) {
            ctx.globalAlpha = p.life;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1.0;
    }
}
