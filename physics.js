// js/physics.js

class PhysicsManager {
    constructor(engine, particles) {
        this.engine = engine;
        this.particles = particles;
        this.slingshotOrigin = { x: 200, y: 450 };
        this.slingshotRange = 100;
        this.slingshotBody = null;
        this.constraint = null;
        this.activeBird = null;
        
        this.setupCollisions();
    }

    setupCollisions() {
        Matter.Events.on(this.engine, 'collisionStart', (event) => {
            const pairs = event.pairs;
            
            for (let i = 0; i < pairs.length; i++) {
                const pair = pairs[i];
                const bodyA = pair.bodyA;
                const bodyB = pair.bodyB;
                
                // Calculate impact velocity roughly
                const velocityA = bodyA.velocity;
                const velocityB = bodyB.velocity;
                const relativeVelocity = {
                    x: velocityA.x - velocityB.x,
                    y: velocityA.y - velocityB.y
                };
                const impactSpeed = Math.sqrt(relativeVelocity.x * relativeVelocity.x + relativeVelocity.y * relativeVelocity.y);
                
                if (impactSpeed > 2) { // threshold for damage
                    const damage = impactSpeed * 5;
                    
                    if (bodyA.entity) bodyA.entity.takeDamage(damage);
                    if (bodyB.entity) bodyB.entity.takeDamage(damage);

                    // Add some particles
                    if (impactSpeed > 5) {
                        const hitX = pair.collision.supports[0] ? pair.collision.supports[0].x : bodyA.position.x;
                        const hitY = pair.collision.supports[0] ? pair.collision.supports[0].y : bodyA.position.y;
                        
                        if (bodyA.label === 'block' || bodyB.label === 'block') {
                            const mat = bodyA.entity?.material || bodyB.entity?.material;
                            if (mat === 'wood') this.particles.emitWood(hitX, hitY);
                            else if (mat === 'ice') this.particles.emitIce(hitX, hitY);
                            else if (mat === 'stone') this.particles.emitStone(hitX, hitY);
                            
                            Utils.playHit();
                        }
                    }
                }
            }
        });
    }

    attachBird(bird) {
        this.activeBird = bird;
        Matter.Body.setStatic(bird.body, true);
        Matter.Body.setPosition(bird.body, this.slingshotOrigin);
        Matter.Body.setVelocity(bird.body, { x: 0, y: 0 });
        Matter.Body.setAngularVelocity(bird.body, 0);
    }

    releaseBird() {
        if (!this.activeBird) return;
        
        const pos = this.activeBird.body.position;
        const dx = this.slingshotOrigin.x - pos.x;
        const dy = this.slingshotOrigin.y - pos.y;
        
        Matter.Body.setStatic(this.activeBird.body, false);
        
        // Apply velocity based on distance pulled back
        const power = 0.25;
        Matter.Body.setVelocity(this.activeBird.body, {
            x: dx * power,
            y: dy * power
        });
        
        Utils.playShoot();
        
        // Let game loop know bird is in flight
        return this.activeBird;
    }

    renderSlingshot(ctx, isDragging, mousePos) {
        ctx.lineWidth = 10;
        ctx.strokeStyle = '#5c3a21';
        
        // Draw back band
        ctx.beginPath();
        ctx.moveTo(this.slingshotOrigin.x - 15, this.slingshotOrigin.y + 10);
        
        if (isDragging && this.activeBird) {
            ctx.lineTo(this.activeBird.body.position.x, this.activeBird.body.position.y);
        } else {
            ctx.lineTo(this.slingshotOrigin.x, this.slingshotOrigin.y);
        }
        ctx.stroke();

        // Draw active bird if in slingshot (handled by entity render, but we want it between bands)

        // Draw front band
        ctx.lineWidth = 8;
        ctx.strokeStyle = '#382212';
        ctx.beginPath();
        ctx.moveTo(this.slingshotOrigin.x + 15, this.slingshotOrigin.y - 10);
        
        if (isDragging && this.activeBird) {
            ctx.lineTo(this.activeBird.body.position.x, this.activeBird.body.position.y);
        } else {
            ctx.lineTo(this.slingshotOrigin.x, this.slingshotOrigin.y);
        }
        ctx.stroke();
        
        // Draw Slingshot base (Y-shape)
        ctx.lineWidth = 15;
        ctx.strokeStyle = '#8B4513';
        ctx.beginPath();
        ctx.moveTo(this.slingshotOrigin.x, this.slingshotOrigin.y + 20);
        ctx.lineTo(this.slingshotOrigin.x, this.slingshotOrigin.y + 120); // pole down
        
        ctx.moveTo(this.slingshotOrigin.x, this.slingshotOrigin.y + 20);
        ctx.lineTo(this.slingshotOrigin.x - 20, this.slingshotOrigin.y - 20); // left fork
        
        ctx.moveTo(this.slingshotOrigin.x, this.slingshotOrigin.y + 20);
        ctx.lineTo(this.slingshotOrigin.x + 20, this.slingshotOrigin.y - 20); // right fork
        ctx.stroke();
    }
}
