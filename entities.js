// js/entities.js

// Using Matter.js aliases
const Bodies = Matter.Bodies;
const Body = Matter.Body;

class Entity {
    constructor(world, x, y, options) {
        this.world = world;
        this.body = null;
        this.type = 'entity';
        this.health = 100;
        this.maxHealth = 100;
        this.isDestroyed = false;
        this.color = '#fff';
    }

    takeDamage(amount) {
        if (this.isDestroyed) return;
        this.health -= amount;
        if (this.health <= 0) {
            this.destroy();
        }
    }

    destroy() {
        if (this.isDestroyed) return;
        this.isDestroyed = true;
        Matter.World.remove(this.world, this.body);
    }
}

class Bird extends Entity {
    constructor(world, x, y, type = 'red') {
        super(world, x, y);
        this.type = 'bird';
        this.birdType = type;
        this.radius = 15;
        this.powerUsed = false;
        
        // Base bird properties
        let options = {
            restitution: 0.5,
            density: 0.005,
            friction: 0.5,
            label: 'bird'
        };

        if (type === 'yellow') {
            this.color = '#ffcc00';
            this.radius = 12;
            options.density = 0.003;
        } else if (type === 'black') {
            this.color = '#333333';
            this.radius = 18;
            options.density = 0.008;
        } else {
            // red bird
            this.color = '#ff3b30';
        }

        this.body = Bodies.circle(x, y, this.radius, options);
        // Link our object to the Matter body
        this.body.entity = this;
        Matter.World.add(world, this.body);
    }

    usePower(particles) {
        if (this.powerUsed) return;
        this.powerUsed = true;
        
        if (this.birdType === 'yellow') {
            // Speed boost
            const velocity = this.body.velocity;
            Body.setVelocity(this.body, { x: velocity.x * 1.5, y: velocity.y * 1.5 });
            particles.emitFeathers(this.body.position.x, this.body.position.y, this.color);
            Utils.playSound('sine', 800, 0.2);
        } else if (this.birdType === 'black') {
            // Explosion force handled in physics.js during update or collision, 
            // but for simplicity, we trigger explosion state
            this.explode(particles);
        }
    }

    explode(particles) {
        this.destroy();
        particles.emit(this.body.position.x, this.body.position.y, '#ff9900', 30, 8);
        Utils.playDestroy();
        
        // Simple blast radius effect will be handled by game engine checking distances,
        // or we just apply force to all bodies in radius here:
        const allBodies = Matter.Composite.allBodies(this.world);
        for (let b of allBodies) {
            if (b !== this.body && b.isStatic === false) {
                const d = Utils.dist(this.body.position, b.position);
                if (d < 100) {
                    const forceMagnitude = (100 - d) * 0.0005;
                    const angle = Math.atan2(b.position.y - this.body.position.y, b.position.x - this.body.position.x);
                    Body.applyForce(b, b.position, {
                        x: Math.cos(angle) * forceMagnitude,
                        y: Math.sin(angle) * forceMagnitude
                    });
                    
                    if (b.entity && typeof b.entity.takeDamage === 'function') {
                        b.entity.takeDamage(100);
                    }
                }
            }
        }
    }

    render(ctx) {
        const pos = this.body.position;
        const angle = this.body.angle;
        
        ctx.translate(pos.x, pos.y);
        ctx.rotate(angle);
        
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, 2 * Math.PI);
        ctx.fill();
        ctx.stroke();

        // Eyes
        ctx.fillStyle = 'white';
        ctx.beginPath();
        ctx.arc(5, -4, 4, 0, 2 * Math.PI);
        ctx.fill();
        ctx.fillStyle = 'black';
        ctx.beginPath();
        ctx.arc(6, -4, 2, 0, 2 * Math.PI);
        ctx.fill();

        // Beak
        ctx.fillStyle = '#ffaa00';
        ctx.beginPath();
        ctx.moveTo(10, 0);
        ctx.lineTo(20, 5);
        ctx.lineTo(10, 10);
        ctx.fill();
        
        ctx.rotate(-angle);
        ctx.translate(-pos.x, -pos.y);
    }
}

class Pig extends Entity {
    constructor(world, x, y, r = 15) {
        super(world, x, y);
        this.type = 'pig';
        this.radius = r;
        this.health = r * 3; 
        this.maxHealth = this.health;
        this.color = '#76d43e';
        
        this.body = Bodies.circle(x, y, this.radius, {
            restitution: 0.4,
            density: 0.003,
            friction: 0.5,
            label: 'pig'
        });
        this.body.entity = this;
        Matter.World.add(world, this.body);
    }

    render(ctx) {
        const pos = this.body.position;
        const angle = this.body.angle;
        
        ctx.translate(pos.x, pos.y);
        ctx.rotate(angle);
        
        // Damage indication color shift
        const healthPercent = this.health / this.maxHealth;
        ctx.fillStyle = healthPercent > 0.5 ? this.color : '#8fbc8f';
        
        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, 2 * Math.PI);
        ctx.fill();
        ctx.strokeStyle = '#2b5314';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Snout
        ctx.fillStyle = '#9ae46a';
        ctx.beginPath();
        ctx.ellipse(0, 3, this.radius * 0.4, this.radius * 0.3, 0, 0, 2 * Math.PI);
        ctx.fill();
        ctx.stroke();

        // Eyes
        ctx.fillStyle = 'white';
        ctx.beginPath();
        ctx.arc(-this.radius * 0.4, -this.radius * 0.3, this.radius * 0.2, 0, 2 * Math.PI);
        ctx.arc(this.radius * 0.4, -this.radius * 0.3, this.radius * 0.2, 0, 2 * Math.PI);
        ctx.fill();
        ctx.fillStyle = 'black';
        ctx.beginPath();
        ctx.arc(-this.radius * 0.4, -this.radius * 0.3, this.radius * 0.08, 0, 2 * Math.PI);
        ctx.arc(this.radius * 0.4, -this.radius * 0.3, this.radius * 0.08, 0, 2 * Math.PI);
        ctx.fill();
        
        ctx.rotate(-angle);
        ctx.translate(-pos.x, -pos.y);
    }
}

class Block extends Entity {
    constructor(world, x, y, w, h, material = 'wood') {
        super(world, x, y);
        this.type = 'block';
        this.material = material;
        this.w = w;
        this.h = h;
        
        let options = {
            friction: 0.8,
            restitution: 0.2,
            label: 'block'
        };

        if (material === 'wood') {
            this.color = '#c68e58';
            this.health = 50;
            options.density = 0.005;
        } else if (material === 'ice') {
            this.color = '#a0e4f7';
            this.health = 20;
            options.density = 0.003;
            options.friction = 0.1; // slippy
        } else if (material === 'stone') {
            this.color = '#888888';
            this.health = 150;
            options.density = 0.015;
        }

        this.maxHealth = this.health;
        this.body = Bodies.rectangle(x, y, w, h, options);
        this.body.entity = this;
        Matter.World.add(world, this.body);
    }

    render(ctx) {
        const pos = this.body.position;
        const angle = this.body.angle;
        
        ctx.translate(pos.x, pos.y);
        ctx.rotate(angle);
        
        const healthPercent = this.health / this.maxHealth;
        
        ctx.globalAlpha = 0.5 + 0.5 * healthPercent;
        Utils.drawRoundedRect(ctx, -this.w/2, -this.h/2, this.w, this.h, 2, this.color, 'black');
        ctx.globalAlpha = 1.0;
        
        // Draw damage cracks if health is low
        if (healthPercent < 0.7) {
            ctx.strokeStyle = 'rgba(0,0,0,0.5)';
            ctx.beginPath();
            ctx.moveTo(-this.w/3, -this.h/3);
            ctx.lineTo(this.w/4, this.h/4);
            ctx.stroke();
        }
        
        ctx.rotate(-angle);
        ctx.translate(-pos.x, -pos.y);
    }
}
