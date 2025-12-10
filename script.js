/*
 * ========================================
 * BRICK BREAKER GAME - COMPLETE GAME LOGIC
 * ========================================
 * 
 * README / DOCUMENTATION
 * ----------------------
 * 
 * HOW TO RUN LOCALLY:
 * 1. Open index.html in any modern web browser
 * 2. No build process or server required
 * 3. Works completely offline
 * 
 * HOW TO REPLACE AUDIO ASSETS:
 * 1. Place your .mp3 files in the assets/ folder
 * 2. Keep filenames: hit.mp3, brick_break.mp3, lose.mp3, bounce.mp3
 * 3. Or update the AUDIO_FILES object below with new paths
 * 4. Audio files should be short (< 1 second) for best experience
 * 
 * HOW TO TWEAK GAME CONSTANTS:
 * - Scroll down to the CONFIG object (line ~50)
 * - Adjust values and reload the page
 * - Recommended ranges are commented next to each constant
 * 
 * TUNABLE CONSTANTS:
 * - BALL_SPEED: 4-10 (initial ball speed)
 * - BALL_SPEED_INCREMENT: 0.1-0.5 (speed increase per level)
 * - PADDLE_WIDTH: 80-160 (paddle width in pixels)
 * - PADDLE_SPEED: 5-15 (paddle movement speed)
 * - BRICK_ROWS: 3-8 (number of brick rows)
 * - BRICK_COLS: 6-12 (number of brick columns)
 * - POWERUP_CHANCE: 0.1-0.4 (probability of powerup drop, 0-1)
 * - POWERUP_DURATION: 5000-15000 (powerup effect duration in ms)
 * - LIVES: 3-5 (starting lives)
 * 
 * GAME ARCHITECTURE:
 * - Game object encapsulates all state and logic
 * - requestAnimationFrame drives the game loop at ~60 FPS
 * - Collision detection uses AABB for rectangles, circle-rect for ball
 * - Power-ups spawn randomly from destroyed bricks and fall with gravity
 * - Levels progress automatically when all bricks are cleared
 * 
 * HOW TO ADD NEW POWER-UPS:
 * 1. Add new type to POWERUP_TYPES object
 * 2. Implement effect in applyPowerup() function
 * 3. Add cleanup logic in update() if timed effect
 * 
 * HOW TO ADD NEW LEVELS:
 * - Levels auto-generate with increasing difficulty
 * - Modify createBricks() to add custom patterns
 * - Or create LEVEL_PATTERNS array with predefined layouts
 */

// ==========================================
// CONFIGURATION & CONSTANTS
// ==========================================

const CONFIG = {
    // Canvas settings
    CANVAS_WIDTH: 800,          // Base canvas width
    CANVAS_HEIGHT: 600,         // Base canvas height
    
    // Ball settings
    BALL_RADIUS: 8,             // Ball size (6-12)
    BALL_SPEED: 5,              // Initial speed (4-10)
    BALL_SPEED_INCREMENT: 0.3,  // Speed increase per level (0.1-0.5)
    BALL_MAX_SPEED: 12,         // Maximum ball speed cap
    
    // Paddle settings
    PADDLE_WIDTH: 100,          // Paddle width (80-160)
    PADDLE_HEIGHT: 15,          // Paddle height
    PADDLE_SPEED: 8,            // Movement speed (5-15)
    PADDLE_Y_OFFSET: 50,        // Distance from bottom
    
    // Brick settings
    BRICK_ROWS: 5,              // Number of rows (3-8)
    BRICK_COLS: 8,              // Number of columns (6-12)
    BRICK_WIDTH: 90,            // Calculated dynamically
    BRICK_HEIGHT: 25,           // Brick height
    BRICK_PADDING: 5,           // Space between bricks
    BRICK_OFFSET_TOP: 60,       // Top margin
    BRICK_OFFSET_LEFT: 10,      // Left margin
    
    // Gameplay settings
    LIVES: 3,                   // Starting lives (3-5)
    POWERUP_CHANCE: 0.25,       // Drop chance (0.1-0.4)
    POWERUP_DURATION: 8000,     // Effect duration in ms (5000-15000)
    POWERUP_FALL_SPEED: 2,      // Falling speed
    PARTICLE_COUNT: 15,         // Particles per brick break
    
    // Difficulty multipliers
    DIFFICULTY: {
        easy: { ballSpeed: 0.7, paddleWidth: 1.3, lives: 4 },
        normal: { ballSpeed: 1.0, paddleWidth: 1.0, lives: 3 },
        hard: { ballSpeed: 1.3, paddleWidth: 0.8, lives: 2 }
    }
};

// Audio file paths
const AUDIO_FILES = {
    hit: 'assets/hit.mp3',
    brickBreak: 'assets/brick_break.mp3',
    lose: 'assets/lose.mp3',
    bounce: 'assets/bounce.mp3'
};

// Power-up types
const POWERUP_TYPES = {
    EXPAND_PADDLE: {
        name: 'Expand Paddle',
        color: '#10b981',
        emoji: '↔️',
        duration: true
    },
    EXTRA_LIFE: {
        name: 'Extra Life',
        color: '#ef4444',
        emoji: '❤️',
        duration: false
    },
    MULTI_BALL: {
        name: 'Multi Ball',
        color: '#f59e0b',
        emoji: '⚡',
        duration: false
    },
    SLOW_BALL: {
        name: 'Slow Ball',
        color: '#3b82f6',
        emoji: '🐌',
        duration: true
    }
};

// Brick colors by hit points
const BRICK_COLORS = [
    { hp: 1, color: '#6366f1', glow: 'rgba(99, 102, 241, 0.5)' },
    { hp: 2, color: '#ec4899', glow: 'rgba(236, 72, 153, 0.5)' },
    { hp: 3, color: '#f59e0b', glow: 'rgba(245, 158, 11, 0.5)' }
];

// ==========================================
// GAME OBJECT - Main game state and logic
// ==========================================

const Game = {
    // Canvas and context
    canvas: null,
    ctx: null,
    
    // Game state
    state: 'start', // start, playing, paused, gameOver
    score: 0,
    highScore: 0,
    level: 1,
    lives: CONFIG.LIVES,
    difficulty: 'normal',
    
    // Game objects
    ball: null,
    paddle: null,
    bricks: [],
    powerups: [],
    particles: [],
    extraBalls: [],
    
    // Input state
    keys: {},
    mouse: { x: 0, y: 0 },
    touch: { active: false, x: 0 },
    
    // Audio
    sounds: {},
    muted: false,
    
    // Power-up effects
    activePowerups: {},
    
    // Animation
    animationId: null,
    lastTime: 0,
    
    // Initialize game
    init() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        
        // Set up high DPI canvas
        this.setupCanvas();
        
        // Load high score from localStorage
        this.highScore = parseInt(localStorage.getItem('brickBreakerHighScore')) || 0;
        document.getElementById('highScore').textContent = this.highScore;
        
        // Load audio
        this.loadAudio();
        
        // Set up event listeners
        this.setupEventListeners();
        
        // Show start screen
        this.showScreen('startScreen');
    },
    
    // Set up canvas for high DPI displays
    setupCanvas() {
        const dpr = window.devicePixelRatio || 1;
        const rect = this.canvas.parentElement.getBoundingClientRect();
        
        // Calculate canvas size to fit container while maintaining aspect ratio
        const maxWidth = rect.width - 40;
        const maxHeight = rect.height - 40;
        const aspectRatio = CONFIG.CANVAS_WIDTH / CONFIG.CANVAS_HEIGHT;
        
        let width = maxWidth;
        let height = width / aspectRatio;
        
        if (height > maxHeight) {
            height = maxHeight;
            width = height * aspectRatio;
        }
        
        this.canvas.width = CONFIG.CANVAS_WIDTH * dpr;
        this.canvas.height = CONFIG.CANVAS_HEIGHT * dpr;
        this.canvas.style.width = width + 'px';
        this.canvas.style.height = height + 'px';
        
        this.ctx.scale(dpr, dpr);
    },
    
    // Load audio files
    loadAudio() {
        Object.keys(AUDIO_FILES).forEach(key => {
            this.sounds[key] = new Audio(AUDIO_FILES[key]);
            this.sounds[key].volume = 0.3;
            // Handle audio load errors gracefully
            this.sounds[key].addEventListener('error', () => {
                console.warn(`Audio file ${AUDIO_FILES[key]} not found. Continuing without sound.`);
            });
        });
    },
    
    // Play sound effect
    playSound(soundName) {
        if (this.muted || !this.sounds[soundName]) return;
        
        const sound = this.sounds[soundName].cloneNode();
        sound.volume = 0.3;
        sound.play().catch(() => {
            // Silently fail if audio can't play
        });
    },
    
    // Toggle mute
    toggleMute() {
        this.muted = !this.muted;
        const soundBtns = document.querySelectorAll('[id^="soundToggle"]');
        soundBtns.forEach(btn => {
            btn.textContent = this.muted ? '🔇 SOUND OFF' : '🔊 SOUND ON';
        });
    },
    
    // Set up all event listeners
    setupEventListeners() {
        // Keyboard controls
        document.addEventListener('keydown', (e) => {
            this.keys[e.key] = true;
            
            // Space to launch/pause
            if (e.key === ' ') {
                e.preventDefault();
                if (this.state === 'playing') {
                    if (this.ball.launched) {
                        this.pause();
                    } else {
                        this.launchBall();
                    }
                }
            }
            
            // P to pause
            if (e.key === 'p' || e.key === 'P') {
                if (this.state === 'playing') this.pause();
                else if (this.state === 'paused') this.resume();
            }
            
            // M to mute
            if (e.key === 'm' || e.key === 'M') {
                this.toggleMute();
            }
        });
        
        document.addEventListener('keyup', (e) => {
            this.keys[e.key] = false;
        });
        
        // Mouse controls
        this.canvas.addEventListener('mousemove', (e) => {
            const rect = this.canvas.getBoundingClientRect();
            this.mouse.x = (e.clientX - rect.left) * (CONFIG.CANVAS_WIDTH / rect.width);
        });
        
        this.canvas.addEventListener('click', () => {
            if (this.state === 'playing' && !this.ball.launched) {
                this.launchBall();
            }
        });
        
        // Touch controls
        this.canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            const rect = this.canvas.getBoundingClientRect();
            const touch = e.touches[0];
            this.touch.active = true;
            this.touch.x = (touch.clientX - rect.left) * (CONFIG.CANVAS_WIDTH / rect.width);
            
            if (!this.ball.launched) {
                this.launchBall();
            }
        });
        
        this.canvas.addEventListener('touchmove', (e) => {
            e.preventDefault();
            if (this.touch.active) {
                const rect = this.canvas.getBoundingClientRect();
                const touch = e.touches[0];
                this.touch.x = (touch.clientX - rect.left) * (CONFIG.CANVAS_WIDTH / rect.width);
            }
        });
        
        this.canvas.addEventListener('touchend', () => {
            this.touch.active = false;
        });
        
        // Mobile button controls
        document.getElementById('leftBtn').addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.keys['ArrowLeft'] = true;
        });
        
        document.getElementById('leftBtn').addEventListener('touchend', (e) => {
            e.preventDefault();
            this.keys['ArrowLeft'] = false;
        });
        
        document.getElementById('rightBtn').addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.keys['ArrowRight'] = true;
        });
        
        document.getElementById('rightBtn').addEventListener('touchend', (e) => {
            e.preventDefault();
            this.keys['ArrowRight'] = false;
        });
        
        document.getElementById('launchBtn').addEventListener('click', () => {
            if (this.state === 'playing' && !this.ball.launched) {
                this.launchBall();
            }
        });
        
        // UI button listeners
        document.getElementById('startBtn').addEventListener('click', () => this.startGame());
        document.getElementById('pauseBtn').addEventListener('click', () => this.pause());
        document.getElementById('resumeBtn').addEventListener('click', () => this.resume());
        document.getElementById('restartBtn').addEventListener('click', () => this.restart());
        document.getElementById('quitBtn').addEventListener('click', () => this.quitToMenu());
        document.getElementById('playAgainBtn').addEventListener('click', () => this.startGame());
        document.getElementById('menuBtn').addEventListener('click', () => this.quitToMenu());
        
        // Sound toggle buttons
        document.querySelectorAll('[id^="soundToggle"]').forEach(btn => {
            btn.addEventListener('click', () => this.toggleMute());
        });
        
        // Window resize
        window.addEventListener('resize', () => this.setupCanvas());
    },
    
    // Show specific screen
    showScreen(screenId) {
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        document.getElementById(screenId).classList.add('active');
    },
    
    // Start new game
    startGame() {
        this.difficulty = document.getElementById('difficulty').value;
        const diffConfig = CONFIG.DIFFICULTY[this.difficulty];
        
        this.score = 0;
        this.level = 1;
        this.lives = diffConfig.lives;
        this.activePowerups = {};
        this.extraBalls = [];
        
        this.updateHUD();
        this.startLevel();
        this.showScreen('gameScreen');
        this.state = 'playing';
        this.gameLoop();
    },
    
    // Start a new level
    startLevel() {
        const diffConfig = CONFIG.DIFFICULTY[this.difficulty];
        
        // Create paddle
        this.paddle = {
            x: CONFIG.CANVAS_WIDTH / 2 - (CONFIG.PADDLE_WIDTH * diffConfig.paddleWidth) / 2,
            y: CONFIG.CANVAS_HEIGHT - CONFIG.PADDLE_Y_OFFSET,
            width: CONFIG.PADDLE_WIDTH * diffConfig.paddleWidth,
            height: CONFIG.PADDLE_HEIGHT,
            baseWidth: CONFIG.PADDLE_WIDTH * diffConfig.paddleWidth,
            speed: CONFIG.PADDLE_SPEED
        };
        
        // Create ball
        const ballSpeed = CONFIG.BALL_SPEED * diffConfig.ballSpeed + 
                         (this.level - 1) * CONFIG.BALL_SPEED_INCREMENT;
        
        this.ball = {
            x: this.paddle.x + this.paddle.width / 2,
            y: this.paddle.y - CONFIG.BALL_RADIUS,
            radius: CONFIG.BALL_RADIUS,
            dx: 0,
            dy: 0,
            speed: Math.min(ballSpeed, CONFIG.BALL_MAX_SPEED),
            launched: false
        };
        
        // Create bricks
        this.createBricks();
        
        // Clear powerups and particles
        this.powerups = [];
        this.particles = [];
    },
    
    // Create brick layout
    createBricks() {
        this.bricks = [];
        const rows = CONFIG.BRICK_ROWS + Math.floor(this.level / 3);
        const cols = CONFIG.BRICK_COLS;
        
        for (let row = 0; row < rows; row++) {
            for (let col = 0; col < cols; col++) {
                // Determine hit points based on row (higher rows = more HP)
                let hp = 1;
                if (row < 2) hp = 3;
                else if (row < 4) hp = 2;
                
                // Increase HP for higher levels
                if (this.level > 3) hp = Math.min(hp + Math.floor(this.level / 4), 3);
                
                const brick = {
                    x: col * (CONFIG.BRICK_WIDTH + CONFIG.BRICK_PADDING) + CONFIG.BRICK_OFFSET_LEFT,
                    y: row * (CONFIG.BRICK_HEIGHT + CONFIG.BRICK_PADDING) + CONFIG.BRICK_OFFSET_TOP,
                    width: CONFIG.BRICK_WIDTH,
                    height: CONFIG.BRICK_HEIGHT,
                    hp: hp,
                    maxHp: hp,
                    active: true
                };
                
                this.bricks.push(brick);
            }
        }
    },
    
    // Launch the ball
    launchBall() {
        if (!this.ball.launched) {
            const angle = -Math.PI / 2 + (Math.random() - 0.5) * 0.5;
            this.ball.dx = Math.cos(angle) * this.ball.speed;
            this.ball.dy = Math.sin(angle) * this.ball.speed;
            this.ball.launched = true;
            this.playSound('hit');
        }
    },
    
    // Main game loop
    gameLoop(timestamp = 0) {
        if (this.state !== 'playing') return;
        
        const deltaTime = timestamp - this.lastTime;
        this.lastTime = timestamp;
        
        this.update(deltaTime);
        this.draw();
        
        this.animationId = requestAnimationFrame((t) => this.gameLoop(t));
    },
    
    // Update game state
    update(deltaTime) {
        // Update paddle position
        this.updatePaddle();
        
        // Update ball
        this.updateBall();
        
        // Update extra balls
        this.extraBalls.forEach((ball, index) => {
            this.updateBallPhysics(ball);
            if (ball.y - ball.radius > CONFIG.CANVAS_HEIGHT) {
                this.extraBalls.splice(index, 1);
            }
        });
        
        // Update powerups
        this.updatePowerups();
        
        // Update particles
        this.updateParticles();
        
        // Check for level completion
        if (this.bricks.every(brick => !brick.active)) {
            this.levelComplete();
        }
        
        // Update active powerup timers
        Object.keys(this.activePowerups).forEach(type => {
            if (this.activePowerups[type].endTime < Date.now()) {
                this.removePowerup(type);
            }
        });
    },
    
    // Update paddle position based on input
    updatePaddle() {
        // Keyboard control
        if (this.keys['ArrowLeft']) {
            this.paddle.x -= this.paddle.speed;
        }
        if (this.keys['ArrowRight']) {
            this.paddle.x += this.paddle.speed;
        }
        
        // Mouse control
        if (this.mouse.x > 0) {
            this.paddle.x = this.mouse.x - this.paddle.width / 2;
        }
        
        // Touch control
        if (this.touch.active) {
            this.paddle.x = this.touch.x - this.paddle.width / 2;
        }
        
        // Keep paddle in bounds
        this.paddle.x = Math.max(0, Math.min(this.paddle.x, CONFIG.CANVAS_WIDTH - this.paddle.width));
    },
    
    // Update ball position and collisions
    updateBall() {
        if (!this.ball.launched) {
            // Ball follows paddle before launch
            this.ball.x = this.paddle.x + this.paddle.width / 2;
            this.ball.y = this.paddle.y - this.ball.radius;
        } else {
            this.updateBallPhysics(this.ball);
            
            // Check if ball fell off screen
            if (this.ball.y - this.ball.radius > CONFIG.CANVAS_HEIGHT) {
                if (this.extraBalls.length > 0) {
                    // Transfer an extra ball to main ball
                    this.ball = this.extraBalls.pop();
                } else {
                    this.loseLife();
                }
            }
        }
    },
    
    // Update ball physics and collisions
    updateBallPhysics(ball) {
        ball.x += ball.dx;
        ball.y += ball.dy;
        
        // Wall collisions
        if (ball.x - ball.radius < 0 || ball.x + ball.radius > CONFIG.CANVAS_WIDTH) {
            ball.dx = -ball.dx;
            ball.x = Math.max(ball.radius, Math.min(ball.x, CONFIG.CANVAS_WIDTH - ball.radius));
            this.playSound('bounce');
        }
        
        if (ball.y - ball.radius < 0) {
            ball.dy = -ball.dy;
            ball.y = ball.radius;
            this.playSound('bounce');
        }
        
        // Paddle collision
        this.checkPaddleCollision(ball);
        
        // Brick collisions
        this.checkBrickCollisions(ball);
    },
    
    // Check collision between ball and paddle
    checkPaddleCollision(ball) {
        if (ball.y + ball.radius > this.paddle.y &&
            ball.y - ball.radius < this.paddle.y + this.paddle.height &&
            ball.x > this.paddle.x &&
            ball.x < this.paddle.x + this.paddle.width) {
            
            // Calculate hit position on paddle (-1 to 1)
            const hitPos = (ball.x - (this.paddle.x + this.paddle.width / 2)) / (this.paddle.width / 2);
            
            // Adjust angle based on hit position
            const angle = hitPos * (Math.PI / 3); // Max 60 degree angle
            const speed = Math.sqrt(ball.dx * ball.dx + ball.dy * ball.dy);
            
            ball.dx = Math.sin(angle) * speed;
            ball.dy = -Math.cos(angle) * speed;
            ball.y = this.paddle.y - ball.radius;
            
            this.playSound('hit');
        }
    },
    
    // Check collisions between ball and bricks
    checkBrickCollisions(ball) {
        for (let brick of this.bricks) {
            if (!brick.active) continue;
            
            // AABB collision detection
            if (ball.x + ball.radius > brick.x &&
                ball.x - ball.radius < brick.x + brick.width &&
                ball.y + ball.radius > brick.y &&
                ball.y - ball.radius < brick.y + brick.height) {
                
                // Determine collision side
                const overlapLeft = ball.x + ball.radius - brick.x;
                const overlapRight = brick.x + brick.width - (ball.x - ball.radius);
                const overlapTop = ball.y + ball.radius - brick.y;
                const overlapBottom = brick.y + brick.height - (ball.y - ball.radius);
                
                const minOverlap = Math.min(overlapLeft, overlapRight, overlapTop, overlapBottom);
                
                // Reflect ball based on collision side
                if (minOverlap === overlapLeft || minOverlap === overlapRight) {
                    ball.dx = -ball.dx;
                } else {
                    ball.dy = -ball.dy;
                }
                
                // Damage brick
                brick.hp--;
                if (brick.hp <= 0) {
                    brick.active = false;
                    this.score += 10 * this.level;
                    this.createParticles(brick.x + brick.width / 2, brick.y + brick.height / 2);
                    this.playSound('brickBreak');
                    
                    // Chance to spawn powerup
                    if (Math.random() < CONFIG.POWERUP_CHANCE) {
                        this.spawnPowerup(brick.x + brick.width / 2, brick.y + brick.height / 2);
                    }
                } else {
                    this.playSound('hit');
                }
                
                this.updateHUD();
                break;
            }
        }
    },
    
    // Update powerups
    updatePowerups() {
        this.powerups.forEach((powerup, index) => {
            powerup.y += CONFIG.POWERUP_FALL_SPEED;
            
            // Check collision with paddle
            if (powerup.y + powerup.size > this.paddle.y &&
                powerup.y < this.paddle.y + this.paddle.height &&
                powerup.x + powerup.size > this.paddle.x &&
                powerup.x < this.paddle.x + this.paddle.width) {
                
                this.applyPowerup(powerup.type);
                this.powerups.splice(index, 1);
                this.playSound('hit');
            }
            
            // Remove if off screen
            if (powerup.y > CONFIG.CANVAS_HEIGHT) {
                this.powerups.splice(index, 1);
            }
        });
    },
    
    // Spawn a random powerup
    spawnPowerup(x, y) {
        const types = Object.keys(POWERUP_TYPES);
        const type = types[Math.floor(Math.random() * types.length)];
        
        this.powerups.push({
            x: x - 15,
            y: y,
            size: 30,
            type: type
        });
    },
    
    // Apply powerup effect
    applyPowerup(type) {
        const powerup = POWERUP_TYPES[type];
        
        switch(type) {
            case 'EXPAND_PADDLE':
                this.paddle.width = this.paddle.baseWidth * 1.5;
                this.activePowerups[type] = {
                    endTime: Date.now() + CONFIG.POWERUP_DURATION
                };
                break;
                
            case 'EXTRA_LIFE':
                this.lives++;
                this.updateHUD();
                break;
                
            case 'MULTI_BALL':
                // Create two extra balls
                for (let i = 0; i < 2; i++) {
                    const angle = (Math.random() - 0.5) * Math.PI;
                    this.extraBalls.push({
                        x: this.ball.x,
                        y: this.ball.y,
                        radius: this.ball.radius,
                        dx: Math.cos(angle) * this.ball.speed,
                        dy: Math.sin(angle) * this.ball.speed,
                        speed: this.ball.speed,
                        launched: true
                    });
                }
                break;
                
            case 'SLOW_BALL':
                const originalSpeed = this.ball.speed;
                this.ball.speed *= 0.6;
                const speedRatio = this.ball.speed / originalSpeed;
                this.ball.dx *= speedRatio;
                this.ball.dy *= speedRatio;
                
                this.activePowerups[type] = {
                    endTime: Date.now() + CONFIG.POWERUP_DURATION,
                    originalSpeed: originalSpeed
                };
                break;
        }
    },
    
    // Remove powerup effect
    removePowerup(type) {
        switch(type) {
            case 'EXPAND_PADDLE':
                this.paddle.width = this.paddle.baseWidth;
                break;
                
            case 'SLOW_BALL':
                const powerup = this.activePowerups[type];
                const speedRatio = powerup.originalSpeed / this.ball.speed;
                this.ball.speed = powerup.originalSpeed;
                this.ball.dx *= speedRatio;
                this.ball.dy *= speedRatio;
                break;
        }
        
        delete this.activePowerups[type];
    },
    
    // Create particle effect
    createParticles(x, y) {
        for (let i = 0; i < CONFIG.PARTICLE_COUNT; i++) {
            this.particles.push({
                x: x,
                y: y,
                vx: (Math.random() - 0.5) * 4,
                vy: (Math.random() - 0.5) * 4,
                life: 1.0,
                size: Math.random() * 4 + 2,
                color: `hsl(${Math.random() * 60 + 200}, 70%, 60%)`
            });
        }
    },
    
    // Update particles
    updateParticles() {
        this.particles.forEach((particle, index) => {
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.vy += 0.1; // Gravity
            particle.life -= 0.02;
            
            if (particle.life <= 0) {
                this.particles.splice(index, 1);
            }
        });
    },
    
    // Lose a life
    loseLife() {
        this.lives--;
        this.updateHUD();
        this.playSound('lose');
        
        // Screen shake effect
        document.querySelector('.canvas-wrapper').classList.add('shake');
        setTimeout(() => {
            document.querySelector('.canvas-wrapper').classList.remove('shake');
        }, 300);
        
        if (this.lives <= 0) {
            this.gameOver();
        } else {
            this.resetBall();
        }
    },
    
    // Reset ball on paddle
    resetBall() {
        this.ball.x = this.paddle.x + this.paddle.width / 2;
        this.ball.y = this.paddle.y - this.ball.radius;
        this.ball.dx = 0;
        this.ball.dy = 0;
        this.ball.launched = false;
        this.extraBalls = [];
    },
    
    // Level complete
    levelComplete() {
        this.level++;
        this.score += 100 * this.level;
        this.updateHUD();
        
        // Brief pause before next level
        this.state = 'paused';
        setTimeout(() => {
            this.startLevel();
            this.state = 'playing';
        }, 1500);
    },
    
    // Game over
    gameOver() {
        this.state = 'gameOver';
        cancelAnimationFrame(this.animationId);
        
        // Update high score
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('brickBreakerHighScore', this.highScore);
            document.getElementById('newHighScore').classList.remove('hidden');
        } else {
            document.getElementById('newHighScore').classList.add('hidden');
        }
        
        // Show game over screen
        document.getElementById('finalScore').textContent = this.score;
        document.getElementById('finalHighScore').textContent = this.highScore;
        document.getElementById('finalLevel').textContent = this.level;
        this.showScreen('gameOverScreen');
    },
    
    // Pause game
    pause() {
        if (this.state === 'playing') {
            this.state = 'paused';
            cancelAnimationFrame(this.animationId);
            this.showScreen('pauseScreen');
        }
    },
    
    // Resume game
    resume() {
        if (this.state === 'paused') {
            this.state = 'playing';
            this.showScreen('gameScreen');
            this.lastTime = performance.now();
            this.gameLoop();
        }
    },
    
    // Restart game
    restart() {
        this.startGame();
    },
    
    // Quit to main menu
    quitToMenu() {
        this.state = 'start';
        cancelAnimationFrame(this.animationId);
        this.showScreen('startScreen');
    },
    
    // Update HUD display
    updateHUD() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('highScore').textContent = this.highScore;
        document.getElementById('level').textContent = this.level;
        
        const hearts = '❤️'.repeat(this.lives);
        document.getElementById('lives').textContent = hearts || '💀';
    },
    
    // Draw everything
    draw() {
        // Clear canvas
        this.ctx.fillStyle = '#1a1a2e';
        this.ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);
        
        // Draw background grid
        this.drawGrid();
        
        // Draw bricks
        this.drawBricks();
        
        // Draw powerups
        this.drawPowerups();
        
        // Draw particles
        this.drawParticles();
        
        // Draw paddle
        this.drawPaddle();
        
        // Draw ball
        this.drawBall(this.ball);
        
        // Draw extra balls
        this.extraBalls.forEach(ball => this.drawBall(ball));
    },
    
    // Draw background grid
    drawGrid() {
        this.ctx.strokeStyle = 'rgba(99, 102, 241, 0.05)';
        this.ctx.lineWidth = 1;
        
        for (let i = 0; i < CONFIG.CANVAS_WIDTH; i += 40) {
            this.ctx.beginPath();
            this.ctx.moveTo(i, 0);
            this.ctx.lineTo(i, CONFIG.CANVAS_HEIGHT);
            this.ctx.stroke();
        }
        
        for (let i = 0; i < CONFIG.CANVAS_HEIGHT; i += 40) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, i);
            this.ctx.lineTo(CONFIG.CANVAS_WIDTH, i);
            this.ctx.stroke();
        }
    },
    
    // Draw bricks
    drawBricks() {
        this.bricks.forEach(brick => {
            if (!brick.active) return;
            
            const colorData = BRICK_COLORS.find(c => c.hp === brick.hp) || BRICK_COLORS[0];
            
            // Brick shadow
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
            this.ctx.fillRect(brick.x + 3, brick.y + 3, brick.width, brick.height);
            
            // Brick gradient
            const gradient = this.ctx.createLinearGradient(
                brick.x, brick.y, brick.x, brick.y + brick.height
            );
            gradient.addColorStop(0, colorData.color);
            gradient.addColorStop(1, this.adjustBrightness(colorData.color, -20));
            
            this.ctx.fillStyle = gradient;
            this.ctx.fillRect(brick.x, brick.y, brick.width, brick.height);
            
            // Brick border
            this.ctx.strokeStyle = this.adjustBrightness(colorData.color, 20);
            this.ctx.lineWidth = 2;
            this.ctx.strokeRect(brick.x, brick.y, brick.width, brick.height);
            
            // HP indicator
            if (brick.hp > 1) {
                this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
                this.ctx.font = 'bold 14px Arial';
                this.ctx.textAlign = 'center';
                this.ctx.textBaseline = 'middle';
                this.ctx.fillText(
                    brick.hp,
                    brick.x + brick.width / 2,
                    brick.y + brick.height / 2
                );
            }
        });
    },
    
    // Draw paddle
    drawPaddle() {
        // Paddle shadow
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        this.ctx.fillRect(
            this.paddle.x + 3,
            this.paddle.y + 3,
            this.paddle.width,
            this.paddle.height
        );
        
        // Paddle gradient
        const gradient = this.ctx.createLinearGradient(
            this.paddle.x,
            this.paddle.y,
            this.paddle.x,
            this.paddle.y + this.paddle.height
        );
        gradient.addColorStop(0, '#10b981');
        gradient.addColorStop(1, '#059669');
        
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(this.paddle.x, this.paddle.y, this.paddle.width, this.paddle.height);
        
        // Paddle glow
        this.ctx.shadowBlur = 15;
        this.ctx.shadowColor = 'rgba(16, 185, 129, 0.6)';
        this.ctx.fillRect(this.paddle.x, this.paddle.y, this.paddle.width, this.paddle.height);
        this.ctx.shadowBlur = 0;
    },
    
    // Draw ball
    drawBall(ball) {
        // Ball shadow
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        this.ctx.beginPath();
        this.ctx.arc(ball.x + 2, ball.y + 2, ball.radius, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Ball gradient
        const gradient = this.ctx.createRadialGradient(
            ball.x - ball.radius / 3,
            ball.y - ball.radius / 3,
            0,
            ball.x,
            ball.y,
            ball.radius
        );
        gradient.addColorStop(0, '#ffffff');
        gradient.addColorStop(0.5, '#f59e0b');
        gradient.addColorStop(1, '#d97706');
        
        this.ctx.fillStyle = gradient;
        this.ctx.beginPath();
        this.ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Ball glow
        this.ctx.shadowBlur = 10;
        this.ctx.shadowColor = 'rgba(245, 158, 11, 0.8)';
        this.ctx.beginPath();
        this.ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.shadowBlur = 0;
    },
    
    // Draw powerups
    drawPowerups() {
        this.powerups.forEach(powerup => {
            const type = POWERUP_TYPES[powerup.type];
            
            // Powerup shadow
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
            this.ctx.fillRect(powerup.x + 2, powerup.y + 2, powerup.size, powerup.size);
            
            // Powerup box
            this.ctx.fillStyle = type.color;
            this.ctx.fillRect(powerup.x, powerup.y, powerup.size, powerup.size);
            
            // Powerup border
            this.ctx.strokeStyle = this.adjustBrightness(type.color, 30);
            this.ctx.lineWidth = 2;
            this.ctx.strokeRect(powerup.x, powerup.y, powerup.size, powerup.size);
            
            // Powerup emoji
            this.ctx.font = '20px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.fillText(
                type.emoji,
                powerup.x + powerup.size / 2,
                powerup.y + powerup.size / 2
            );
        });
    },
    
    // Draw particles
    drawParticles() {
        this.particles.forEach(particle => {
            this.ctx.globalAlpha = particle.life;
            this.ctx.fillStyle = particle.color;
            this.ctx.fillRect(
                particle.x - particle.size / 2,
                particle.y - particle.size / 2,
                particle.size,
                particle.size
            );
        });
        this.ctx.globalAlpha = 1.0;
    },
    
    // Utility: Adjust color brightness
    adjustBrightness(color, amount) {
        const hex = color.replace('#', '');
        const r = Math.max(0, Math.min(255, parseInt(hex.substr(0, 2), 16) + amount));
        const g = Math.max(0, Math.min(255, parseInt(hex.substr(2, 2), 16) + amount));
        const b = Math.max(0, Math.min(255, parseInt(hex.substr(4, 2), 16) + amount));
        return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
    }
};

// ==========================================
// INITIALIZE GAME ON PAGE LOAD
// ==========================================

window.addEventListener('load', () => {
    Game.init();
});
