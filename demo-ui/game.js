// Shadow Realms - Interactive Game Demo
let gameState = {
    player: { x: 50, y: 200, health: 100, maxHealth: 100, name: 'DarkKnight', facing: 'right' },
    enemies: [],
    particles: [],
    score: 0,
    running: false,
    keys: {}
};

let canvas, ctx;
let heroImg, zombieImg, imagesLoaded = 0;

// Load character images
function loadImages() {
    heroImg = new Image();
    zombieImg = new Image();
    
    // Use emoji as fallback, but create better sprites
    heroImg.onload = () => imagesLoaded++;
    zombieImg.onload = () => imagesLoaded++;
    
    // Create hero sprite (knight with sword)
    const heroCanvas = document.createElement('canvas');
    heroCanvas.width = 40;
    heroCanvas.height = 40;
    const heroCtx = heroCanvas.getContext('2d');
    
    // Draw hero
    heroCtx.fillStyle = '#4ecdc4';
    heroCtx.beginPath();
    heroCtx.arc(20, 20, 15, 0, Math.PI * 2);
    heroCtx.fill();
    
    // Helmet
    heroCtx.fillStyle = '#2c3e50';
    heroCtx.fillRect(10, 8, 20, 12);
    
    // Visor
    heroCtx.fillStyle = '#34495e';
    heroCtx.fillRect(12, 12, 16, 6);
    
    // Sword
    heroCtx.strokeStyle = '#95a5a6';
    heroCtx.lineWidth = 3;
    heroCtx.beginPath();
    heroCtx.moveTo(30, 25);
    heroCtx.lineTo(35, 30);
    heroCtx.stroke();
    
    heroImg.src = heroCanvas.toDataURL();
    
    // Create zombie sprite
    const zombieCanvas = document.createElement('canvas');
    zombieCanvas.width = 40;
    zombieCanvas.height = 40;
    const zombieCtx = zombieCanvas.getContext('2d');
    
    // Draw zombie
    zombieCtx.fillStyle = '#7f8c8d';
    zombieCtx.beginPath();
    zombieCtx.arc(20, 20, 15, 0, Math.PI * 2);
    zombieCtx.fill();
    
    // Eyes
    zombieCtx.fillStyle = '#e74c3c';
    zombieCtx.fillRect(12, 15, 5, 5);
    zombieCtx.fillRect(23, 15, 5, 5);
    
    // Mouth
    zombieCtx.fillStyle = '#c0392b';
    zombieCtx.fillRect(14, 26, 12, 3);
    
    // Torn clothes
    zombieCtx.fillStyle = '#34495e';
    zombieCtx.fillRect(8, 30, 24, 8);
    
    zombieImg.src = zombieCanvas.toDataURL();
}

function startGameDemo() {
    const container = document.getElementById('game-container');
    container.classList.remove('hidden');
    
    canvas = document.getElementById('game-canvas');
    ctx = canvas.getContext('2d');
    
    // Load images
    loadImages();
    
    // Initialize game
    gameState.running = true;
    gameState.score = 0;
    gameState.player.health = 100;
    gameState.enemies = [];
    gameState.particles = [];
    
    // Spawn initial enemies
    spawnEnemy();
    spawnEnemy();
    spawnEnemy();
    
    // Event listeners
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('keyup', handleKeyUp);
    canvas.addEventListener('click', handleCanvasClick);
    
    // Start game loop
    gameLoop();
    
    logEvent('🎮 Game Started! DarkKnight enters the dungeon...', 'success');
}

function handleKeyDown(e) {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
        gameState.keys[e.key] = true;
    }
}

function handleKeyUp(e) {
    gameState.keys[e.key] = false;
}

function handleCanvasClick(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const clickX = (e.clientX - rect.left) * scaleX;
    const clickY = (e.clientY - rect.top) * scaleY;
    
    // Check if clicked on enemy with better hit detection
    let hitEnemy = false;
    gameState.enemies.forEach((enemy, index) => {
        const dist = Math.hypot(clickX - enemy.x, clickY - enemy.y);
        if (dist < 25) { // Increased hit radius
            attackEnemy(index, clickX, clickY);
            hitEnemy = true;
        }
    });
    
    // Visual feedback for miss
    if (!hitEnemy) {
        createParticles(clickX, clickY, '#95a5a6', 5);
    }
}

function attackEnemy(index, clickX, clickY) {
    const enemy = gameState.enemies[index];
    const damage = 25 + Math.floor(Math.random() * 25);
    enemy.health -= damage;
    
    // Create hit particles
    createParticles(enemy.x, enemy.y, '#ff6b6b', 15);
    
    // Create damage number
    createDamageNumber(enemy.x, enemy.y, damage);
    
    // Screen shake effect
    canvas.style.transform = 'translate(2px, 2px)';
    setTimeout(() => {
        canvas.style.transform = 'translate(-2px, -2px)';
        setTimeout(() => {
            canvas.style.transform = 'translate(0, 0)';
        }, 50);
    }, 50);
    
    logEvent(`⚔️ Attacked ${enemy.name} for ${damage} damage!`, 'success');
    
    if (enemy.health <= 0) {
        gameState.score += 100;
        logEvent(`💀 Defeated ${enemy.name}! +100 points`, 'success');
        
        // Death explosion
        createParticles(enemy.x, enemy.y, '#e74c3c', 30);
        
        gameState.enemies.splice(index, 1);
        
        // Spawn new enemy
        setTimeout(() => spawnEnemy(), 1000);
    }
}

function createParticles(x, y, color, count) {
    for (let i = 0; i < count; i++) {
        gameState.particles.push({
            x: x,
            y: y,
            vx: (Math.random() - 0.5) * 8,
            vy: (Math.random() - 0.5) * 8,
            life: 1,
            color: color,
            size: Math.random() * 4 + 2
        });
    }
}

function createDamageNumber(x, y, damage) {
    gameState.particles.push({
        x: x,
        y: y - 20,
        vx: 0,
        vy: -2,
        life: 1,
        color: '#fff',
        size: 20,
        text: `-${damage}`,
        isDamageNumber: true
    });
}

function spawnEnemy() {
    const names = ['Goblin', 'Skeleton', 'Zombie', 'Wraith', 'Shadow'];
    const enemy = {
        x: canvas.width - 50,
        y: Math.random() * (canvas.height - 40) + 20,
        health: 50,
        maxHealth: 50,
        name: names[Math.floor(Math.random() * names.length)],
        speed: 0.5 + Math.random() * 0.5
    };
    gameState.enemies.push(enemy);
    logEvent(`👹 ${enemy.name} appeared!`, 'warning');
}

function updateGame() {
    // Move player
    const speed = 3;
    let moved = false;
    
    if (gameState.keys['ArrowUp'] && gameState.player.y > 20) {
        gameState.player.y -= speed;
        moved = true;
    }
    if (gameState.keys['ArrowDown'] && gameState.player.y < canvas.height - 20) {
        gameState.player.y += speed;
        moved = true;
    }
    if (gameState.keys['ArrowLeft'] && gameState.player.x > 20) {
        gameState.player.x -= speed;
        gameState.player.facing = 'left';
        moved = true;
    }
    if (gameState.keys['ArrowRight'] && gameState.player.x < canvas.width - 20) {
        gameState.player.x += speed;
        gameState.player.facing = 'right';
        moved = true;
    }
    
    // Move enemies toward player
    gameState.enemies.forEach(enemy => {
        const dx = gameState.player.x - enemy.x;
        const dy = gameState.player.y - enemy.y;
        const dist = Math.hypot(dx, dy);
        
        if (dist > 0) {
            enemy.x += (dx / dist) * enemy.speed;
            enemy.y += (dy / dist) * enemy.speed;
            enemy.facing = dx > 0 ? 'right' : 'left';
        }
        
        // Check collision with player
        if (dist < 30) {
            gameState.player.health -= 0.5;
            
            // Create damage particles on player
            if (Math.random() < 0.1) {
                createParticles(gameState.player.x, gameState.player.y, '#e74c3c', 3);
            }
            
            if (gameState.player.health <= 0) {
                gameState.player.health = 0;
                gameState.running = false;
                createParticles(gameState.player.x, gameState.player.y, '#4ecdc4', 50);
                logEvent('💀 Game Over! You were defeated...', 'error');
            }
        }
    });
    
    // Update particles
    gameState.particles = gameState.particles.filter(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.02;
        p.vy += 0.2; // Gravity
        return p.life > 0;
    });
    
    // Update UI
    updateGameUI();
}

function drawGame() {
    // Clear canvas
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw grid with glow effect
    ctx.strokeStyle = '#16213e';
    ctx.lineWidth = 1;
    for (let i = 0; i < canvas.width; i += 40) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, canvas.height);
        ctx.stroke();
    }
    for (let i = 0; i < canvas.height; i += 40) {
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(canvas.width, i);
        ctx.stroke();
    }
    
    // Draw particles
    gameState.particles.forEach(p => {
        if (p.isDamageNumber) {
            // Draw damage number
            ctx.save();
            ctx.globalAlpha = p.life;
            ctx.fillStyle = p.color;
            ctx.font = 'bold 16px Arial';
            ctx.textAlign = 'center';
            ctx.strokeStyle = '#000';
            ctx.lineWidth = 3;
            ctx.strokeText(p.text, p.x, p.y);
            ctx.fillText(p.text, p.x, p.y);
            ctx.restore();
        } else {
            // Draw particle
            ctx.save();
            ctx.globalAlpha = p.life;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    });
    
    // Draw player with glow
    ctx.save();
    ctx.shadowColor = '#4ecdc4';
    ctx.shadowBlur = 15;
    
    if (imagesLoaded >= 2) {
        ctx.save();
        if (gameState.player.facing === 'left') {
            ctx.translate(gameState.player.x, gameState.player.y);
            ctx.scale(-1, 1);
            ctx.drawImage(heroImg, -20, -20, 40, 40);
        } else {
            ctx.drawImage(heroImg, gameState.player.x - 20, gameState.player.y - 20, 40, 40);
        }
        ctx.restore();
    } else {
        // Fallback circle
        ctx.fillStyle = '#4ecdc4';
        ctx.beginPath();
        ctx.arc(gameState.player.x, gameState.player.y, 18, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.restore();
    
    // Player name tag
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 11px Arial';
    ctx.textAlign = 'center';
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 3;
    ctx.strokeText(gameState.player.name, gameState.player.x, gameState.player.y - 30);
    ctx.fillText(gameState.player.name, gameState.player.x, gameState.player.y - 30);
    
    // Draw enemies with glow
    gameState.enemies.forEach(enemy => {
        ctx.save();
        ctx.shadowColor = '#ff6b6b';
        ctx.shadowBlur = 15;
        
        if (imagesLoaded >= 2) {
            ctx.save();
            if (enemy.facing === 'left') {
                ctx.translate(enemy.x, enemy.y);
                ctx.scale(-1, 1);
                ctx.drawImage(zombieImg, -20, -20, 40, 40);
            } else {
                ctx.drawImage(zombieImg, enemy.x - 20, enemy.y - 20, 40, 40);
            }
            ctx.restore();
        } else {
            // Fallback circle
            ctx.fillStyle = '#ff6b6b';
            ctx.beginPath();
            ctx.arc(enemy.x, enemy.y, 18, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
        
        // Enemy name tag
        ctx.fillStyle = '#ff6b6b';
        ctx.font = 'bold 10px Arial';
        ctx.textAlign = 'center';
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        ctx.strokeText(enemy.name, enemy.x, enemy.y - 30);
        ctx.fillText(enemy.name, enemy.x, enemy.y - 30);
        
        // Health bar with border
        const barWidth = 35;
        const barHeight = 5;
        const healthPercent = enemy.health / enemy.maxHealth;
        
        // Border
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        ctx.strokeRect(enemy.x - barWidth/2 - 1, enemy.y + 22 - 1, barWidth + 2, barHeight + 2);
        
        // Background
        ctx.fillStyle = '#2c3e50';
        ctx.fillRect(enemy.x - barWidth/2, enemy.y + 22, barWidth, barHeight);
        
        // Health
        ctx.fillStyle = healthPercent > 0.5 ? '#e74c3c' : '#c0392b';
        ctx.fillRect(enemy.x - barWidth/2, enemy.y + 22, barWidth * healthPercent, barHeight);
    });
}

function updateGameUI() {
    document.getElementById('health-text').textContent = 
        `${Math.max(0, Math.floor(gameState.player.health))}/${gameState.player.maxHealth}`;
    
    const healthPercent = (gameState.player.health / gameState.player.maxHealth) * 100;
    const healthFill = document.getElementById('player-health');
    healthFill.style.width = healthPercent + '%';
    
    if (healthPercent > 60) {
        healthFill.style.background = '#4ecdc4';
    } else if (healthPercent > 30) {
        healthFill.style.background = '#f39c12';
    } else {
        healthFill.style.background = '#e74c3c';
    }
    
    document.getElementById('game-score').textContent = gameState.score;
}

function gameLoop() {
    if (!gameState.running) return;
    
    updateGame();
    drawGame();
    
    requestAnimationFrame(gameLoop);
}

function logEvent(message, type = 'info') {
    const eventLog = document.getElementById('game-events');
    const entry = document.createElement('div');
    entry.className = `event-entry ${type}`;
    entry.textContent = message;
    eventLog.insertBefore(entry, eventLog.firstChild);
    
    // Keep only last 5 events
    while (eventLog.children.length > 5) {
        eventLog.removeChild(eventLog.lastChild);
    }
}
