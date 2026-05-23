// js/game.js

class Game {
    constructor() {
        this.width = 1000;
        this.height = 600;
        
        // Setup Canvas
        this.canvas = document.createElement('canvas');
        this.canvas.width = this.width;
        this.canvas.height = this.height;
        this.ctx = this.canvas.getContext('2d');
        document.getElementById('game-container').insertBefore(this.canvas, document.getElementById('ui-layer'));
        
        // Setup Matter.js
        this.engine = Matter.Engine.create();
        
        // Ground
        this.ground = Matter.Bodies.rectangle(this.width/2, this.height - 25, this.width + 1000, 50, { 
            isStatic: true, 
            friction: 1.0,
            label: 'ground'
        });
        Matter.World.add(this.engine.world, this.ground);

        // System Managers
        this.particles = new ParticleSystem();
        this.physicsManager = new PhysicsManager(this.engine, this.particles);
        
        // Game State
        this.state = 'MENU'; // MENU, PLAYING, WON, LOST
        this.currentLevel = 0; // 0-indexed
        this.score = 0;
        this.totalScore = 0;
        
        // Entities
        this.entities = [];
        this.birdsQueue = [];
        this.activeBird = null;
        this.isBirdInFlight = false;
        
        // Input state
        this.mouse = { x: 0, y: 0, isDown: false };
        this.dragBody = null;
        
        this.setupUI();
        this.setupInput();
        
        // Start loop
        this.lastTime = performance.now();
        requestAnimationFrame((t) => this.loop(t));
    }

    setupUI() {
        this.ui = {
            hud: document.getElementById('hud'),
            score: document.getElementById('score'),
            level: document.getElementById('level'),
            startScreen: document.getElementById('start-screen'),
            winScreen: document.getElementById('win-screen'),
            loseScreen: document.getElementById('lose-screen'),
            endScreen: document.getElementById('end-screen'),
            winScore: document.getElementById('win-score'),
            totalScore: document.getElementById('total-score')
        };

        document.getElementById('btn-start').addEventListener('click', () => this.startLevel(0));
        document.getElementById('btn-restart').addEventListener('click', () => this.startLevel(this.currentLevel));
        document.getElementById('btn-retry').addEventListener('click', () => this.startLevel(this.currentLevel));
        document.getElementById('btn-next').addEventListener('click', () => {
            if (this.currentLevel < Levels.length - 1) {
                this.startLevel(this.currentLevel + 1);
            } else {
                this.showEndScreen();
            }
        });
        document.getElementById('btn-home').addEventListener('click', () => {
            this.hideAllUI();
            this.ui.startScreen.classList.remove('hidden');
            this.state = 'MENU';
            this.clearWorld();
        });
    }

    setupInput() {
        const getMousePos = (evt) => {
            const rect = this.canvas.getBoundingClientRect();
            // Scale mouse coordinates to canvas resolution
            const scaleX = this.canvas.width / rect.width;
            const scaleY = this.canvas.height / rect.height;
            
            let clientX = evt.clientX;
            let clientY = evt.clientY;
            
            if (evt.touches && evt.touches.length > 0) {
                clientX = evt.touches[0].clientX;
                clientY = evt.touches[0].clientY;
            }
            
            return {
                x: (clientX - rect.left) * scaleX,
                y: (clientY - rect.top) * scaleY
            };
        };

        const handleDown = (evt) => {
            if (this.state !== 'PLAYING') return;
            this.mouse.isDown = true;
            this.mouse = { ...this.mouse, ...getMousePos(evt) };
            
            // Check if clicking near slingshot
            if (this.activeBird && !this.isBirdInFlight) {
                const dist = Utils.dist(this.mouse, this.activeBird.body.position);
                if (dist < 40) {
                    this.dragBody = this.activeBird.body;
                    Utils.playStretch();
                }
            } else if (this.isBirdInFlight && this.activeBird) {
                // Use bird power
                this.activeBird.usePower(this.particles);
            }
        };

        const handleMove = (evt) => {
            if (!this.mouse.isDown || this.state !== 'PLAYING') return;
            evt.preventDefault(); // Prevent scrolling on touch
            const pos = getMousePos(evt);
            this.mouse.x = pos.x;
            this.mouse.y = pos.y;

            if (this.dragBody && this.dragBody === this.activeBird?.body) {
                // Limit drag distance
                let dx = this.mouse.x - this.physicsManager.slingshotOrigin.x;
                let dy = this.mouse.y - this.physicsManager.slingshotOrigin.y;
                let dist = Math.sqrt(dx*dx + dy*dy);
                
                if (dist > this.physicsManager.slingshotRange) {
                    dx = (dx / dist) * this.physicsManager.slingshotRange;
                    dy = (dy / dist) * this.physicsManager.slingshotRange;
                }
                
                Matter.Body.setPosition(this.dragBody, {
                    x: this.physicsManager.slingshotOrigin.x + dx,
                    y: this.physicsManager.slingshotOrigin.y + dy
                });
            }
        };

        const handleUp = (evt) => {
            if (this.state !== 'PLAYING') return;
            this.mouse.isDown = false;
            
            if (this.dragBody === this.activeBird?.body) {
                // Release bird
                this.physicsManager.releaseBird();
                this.isBirdInFlight = true;
                this.dragBody = null;
            }
        };

        this.canvas.addEventListener('mousedown', handleDown);
        this.canvas.addEventListener('mousemove', handleMove);
        window.addEventListener('mouseup', handleUp); // window to catch releases outside canvas
        
        this.canvas.addEventListener('touchstart', handleDown, {passive: false});
        this.canvas.addEventListener('touchmove', handleMove, {passive: false});
        window.addEventListener('touchend', handleUp);
    }

    clearWorld() {
        Matter.World.clear(this.engine.world);
        Matter.Engine.clear(this.engine);
        this.entities = [];
        Matter.World.add(this.engine.world, this.ground);
        this.physicsManager.constraint = null;
        this.activeBird = null;
        this.isBirdInFlight = false;
    }

    startLevel(levelIndex) {
        this.clearWorld();
        this.currentLevel = levelIndex;
        this.score = 0;
        this.updateHUD();
        this.state = 'PLAYING';
        
        this.hideAllUI();
        this.ui.hud.classList.remove('hidden');
        
        const levelData = Levels[levelIndex];
        
        // Load blocks
        levelData.blocks.forEach(b => {
            this.entities.push(new Block(this.engine.world, b.x, b.y, b.w, b.h, b.mat));
        });
        
        // Load pigs
        levelData.pigs.forEach(p => {
            const pig = new Pig(this.engine.world, p.x, p.y, p.r);
            if (p.moving) pig.isMoving = true;
            this.entities.push(pig);
        });
        
        // Load birds queue
        this.birdsQueue = levelData.birds.slice(); // copy array
        
        this.loadNextBird();
    }

    loadNextBird() {
        if (this.birdsQueue.length === 0) {
            // Check win/lose conditions after a delay if no birds left
            this.activeBird = null;
            return;
        }
        
        const type = this.birdsQueue.shift();
        // Spawn birds on the ground behind slingshot
        const startX = 100 - this.birdsQueue.length * 30;
        const bird = new Bird(this.engine.world, startX, this.height - 40, type);
        this.entities.push(bird);
        
        this.activeBird = bird;
        this.isBirdInFlight = false;
        this.physicsManager.attachBird(bird);
    }

    hideAllUI() {
        this.ui.startScreen.classList.add('hidden');
        this.ui.winScreen.classList.add('hidden');
        this.ui.loseScreen.classList.add('hidden');
        this.ui.endScreen.classList.add('hidden');
        this.ui.hud.classList.add('hidden');
    }

    updateHUD() {
        this.ui.score.innerText = this.score;
        this.ui.level.innerText = this.currentLevel + 1;
    }

    checkGameState() {
        if (this.state !== 'PLAYING') return;

        let pigsAlive = false;
        let isMoving = false;

        // Clean up destroyed entities and check pigs
        for (let i = this.entities.length - 1; i >= 0; i--) {
            const e = this.entities[i];
            
            if (e.isDestroyed) {
                // Score logic
                if (e.type === 'pig') {
                    this.score += 5000;
                    this.particles.emitPoof(e.body.position.x, e.body.position.y);
                } else if (e.type === 'block') {
                    this.score += 500;
                }
                
                this.entities.splice(i, 1);
                this.updateHUD();
                continue;
            }

            if (e.type === 'pig') pigsAlive = true;
            
            // Check if things are still moving fast enough to wait
            if (e.body.speed > 0.5) isMoving = true;
            
            // Remove entities that fall off screen
            if (e.body.position.y > this.height + 100 || e.body.position.x > this.width + 100 || e.body.position.x < -100) {
                e.destroy();
            }
        }

        if (!pigsAlive && !isMoving) {
            // Win level
            this.state = 'WON';
            setTimeout(() => this.showWinScreen(), 1500);
            return;
        }

        if (this.isBirdInFlight && !isMoving && this.activeBird) {
            // Bird stopped moving, time for next bird
            setTimeout(() => {
                if (this.activeBird && !this.activeBird.isDestroyed) {
                    this.particles.emitPoof(this.activeBird.body.position.x, this.activeBird.body.position.y);
                    this.activeBird.destroy();
                }
                
                if (pigsAlive) {
                    if (this.birdsQueue.length > 0) {
                        this.loadNextBird();
                    } else {
                        // Lose level
                        this.state = 'LOST';
                        setTimeout(() => {
                            Utils.playLose();
                            this.ui.loseScreen.classList.remove('hidden');
                        }, 1000);
                    }
                }
            }, 1000);
            this.activeBird = null; // Detach reference so we don't trigger this multiple times
        }
    }

    showWinScreen() {
        Utils.playWin();
        // Add score for remaining birds
        this.score += this.birdsQueue.length * 10000;
        this.totalScore += this.score;
        this.updateHUD();
        
        this.ui.winScore.innerText = this.score;
        this.ui.winScreen.classList.remove('hidden');
    }

    showEndScreen() {
        this.hideAllUI();
        this.ui.totalScore.innerText = this.totalScore;
        this.ui.endScreen.classList.remove('hidden');
        Utils.playWin();
    }

    drawBackground() {
        // Sky
        this.ctx.fillStyle = '#87CEEB';
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        // Mountains
        this.ctx.fillStyle = '#9bd3a9';
        this.ctx.beginPath();
        this.ctx.moveTo(0, this.height);
        this.ctx.lineTo(200, 300);
        this.ctx.lineTo(450, this.height);
        this.ctx.fill();
        
        this.ctx.fillStyle = '#78c28b';
        this.ctx.beginPath();
        this.ctx.moveTo(300, this.height);
        this.ctx.lineTo(600, 250);
        this.ctx.lineTo(900, this.height);
        this.ctx.fill();

        // Ground
        this.ctx.fillStyle = '#4CAF50'; // Top grass
        this.ctx.fillRect(0, this.height - 50, this.width, 50);
        this.ctx.fillStyle = '#795548'; // Dirt
        this.ctx.fillRect(0, this.height - 40, this.width, 40);
    }

    loop(timestamp) {
        const deltaTime = timestamp - this.lastTime;
        this.lastTime = timestamp;

        if (this.state === 'PLAYING') {
            // Update physics
            Matter.Engine.update(this.engine, 1000 / 60);
            
            // Special level mechanics (Moving platforms/pigs)
            if (Levels[this.currentLevel].hasMovingParts) {
                const time = this.engine.timing.timestamp;
                this.entities.forEach(e => {
                    if (e.isMoving && e.type === 'pig') {
                        // Move pig up and down
                        const py = 400 + Math.sin(time * 0.002) * 100;
                        Matter.Body.setPosition(e.body, { x: e.body.position.x, y: py });
                        Matter.Body.setVelocity(e.body, { x: 0, y: Math.cos(time * 0.002) * 100 * 0.002 });
                    }
                });
            }

            this.checkGameState();
        }

        // Draw everything
        this.drawBackground();
        
        // Draw Slingshot back
        if (this.state === 'PLAYING') {
            this.physicsManager.renderSlingshot(this.ctx, this.mouse.isDown, this.mouse);
        }

        // Draw entities
        for (let e of this.entities) {
            e.render(this.ctx);
        }
        
        // Draw unused birds waiting
        if (this.state === 'PLAYING') {
            this.birdsQueue.forEach((type, index) => {
                const x = 100 - (index + 1) * 30;
                const y = this.height - 40;
                
                let color = '#ff3b30';
                if (type === 'yellow') color = '#ffcc00';
                if (type === 'black') color = '#333333';
                
                this.ctx.fillStyle = color;
                this.ctx.beginPath();
                this.ctx.arc(x, y, 12, 0, Math.PI * 2);
                this.ctx.fill();
                this.ctx.stroke();
            });
        }

        // Particles
        this.particles.update();
        this.particles.render(this.ctx);

        requestAnimationFrame((t) => this.loop(t));
    }
}

// Start game when window loads
window.onload = () => {
    new Game();
};
