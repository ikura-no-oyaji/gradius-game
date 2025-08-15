// Gradius ゲームロジック
class GradiusGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.gameStarted = false;
        this.gameOver = false;
        this.score = 0;
        this.lives = 3;
        this.powerLevel = 0;
        
        // ゲームオブジェクト
        this.player = null;
        this.bullets = [];
        this.enemies = [];
        this.powerUps = [];
        this.explosions = [];
        this.stars = [];
        
        // タイミング制御
        this.lastEnemySpawn = 0;
        this.enemySpawnDelay = 2000; // 2秒間隔
        
        // キー入力
        this.keys = {};
        this.lastShot = 0;
        this.shotDelay = 200; // 弾の連射間隔
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.createStarField();
        this.gameLoop();
    }
    
    setupEventListeners() {
        // キーボードイベント
        document.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
            
            if (!this.gameStarted && e.code === 'Space') {
                this.startGame();
                e.preventDefault();
            } else if (this.gameOver && e.code === 'Space') {
                this.resetGame();
                e.preventDefault();
            }
        });
        
        document.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });
    }
    
    startGame() {
        this.gameStarted = true;
        this.gameOver = false;
        document.getElementById('startScreen').style.display = 'none';
        document.getElementById('gameCanvas').style.display = 'block';
        document.getElementById('gameUI').style.display = 'block';
        
        // プレイヤー初期化
        this.player = new Player(50, this.canvas.height / 2);
        this.updateUI();
    }
    
    resetGame() {
        this.score = 0;
        this.lives = 3;
        this.powerLevel = 0;
        this.bullets = [];
        this.enemies = [];
        this.powerUps = [];
        this.explosions = [];
        this.gameOver = false;
        
        document.getElementById('gameOver').style.display = 'none';
        this.player = new Player(50, this.canvas.height / 2);
        this.updateUI();
    }
    
    createStarField() {
        // 背景の星を生成
        for (let i = 0; i < 100; i++) {
            this.stars.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                speed: Math.random() * 2 + 0.5,
                size: Math.random() * 2 + 1
            });
        }
    }
    
    handleInput() {
        if (!this.player || this.gameOver) return;
        
        // プレイヤー移動
        if (this.keys['ArrowUp'] && this.player.y > 0) {
            this.player.y -= this.player.speed;
        }
        if (this.keys['ArrowDown'] && this.player.y < this.canvas.height - this.player.height) {
            this.player.y += this.player.speed;
        }
        if (this.keys['ArrowLeft'] && this.player.x > 0) {
            this.player.x -= this.player.speed;
        }
        if (this.keys['ArrowRight'] && this.player.x < this.canvas.width - this.player.width) {
            this.player.x += this.player.speed;
        }
        
        // 弾の発射
        if (this.keys['Space']) {
            const now = Date.now();
            if (now - this.lastShot > this.shotDelay) {
                this.fireBullet();
                this.lastShot = now;
            }
        }
        
        // パワーアップ使用
        if (this.keys['Enter'] && this.powerLevel > 0) {
            this.usePowerUp();
            this.keys['Enter'] = false; // 一回だけ実行
        }
    }
    
    fireBullet() {
        if (!this.player) return;
        
        const bulletSpeed = 8;
        const bulletX = this.player.x + this.player.width;
        const bulletY = this.player.y + this.player.height / 2;
        
        // パワーレベルに応じて弾のパターンを変える
        if (this.powerLevel >= 2) {
            // 3-way shot
            this.bullets.push(new Bullet(bulletX, bulletY, bulletSpeed, 0));
            this.bullets.push(new Bullet(bulletX, bulletY, bulletSpeed, -2));
            this.bullets.push(new Bullet(bulletX, bulletY, bulletSpeed, 2));
        } else {
            // 通常弾
            this.bullets.push(new Bullet(bulletX, bulletY, bulletSpeed, 0));
        }
    }
    
    usePowerUp() {
        // パワーアップを適用（簡略化）
        this.powerLevel--;
        this.updateUI();
    }
    
    spawnEnemy() {
        const now = Date.now();
        if (now - this.lastEnemySpawn > this.enemySpawnDelay) {
            const enemyY = Math.random() * (this.canvas.height - 50);
            const enemyType = Math.random() < 0.3 ? 'fast' : 'normal';
            this.enemies.push(new Enemy(this.canvas.width, enemyY, enemyType));
            this.lastEnemySpawn = now;
            
            // 時間経過で敵の出現頻度を上げる
            if (this.enemySpawnDelay > 800) {
                this.enemySpawnDelay -= 10;
            }
        }
    }
    
    updateBullets() {
        for (let i = this.bullets.length - 1; i >= 0; i--) {
            const bullet = this.bullets[i];
            bullet.update();
            
            // 画面外に出た弾を削除
            if (bullet.x > this.canvas.width) {
                this.bullets.splice(i, 1);
            }
        }
    }
    
    updateEnemies() {
        for (let i = this.enemies.length - 1; i >= 0; i--) {
            const enemy = this.enemies[i];
            enemy.update();
            
            // 画面外に出た敵を削除
            if (enemy.x < -enemy.width) {
                this.enemies.splice(i, 1);
            }
        }
    }
    
    updateExplosions() {
        for (let i = this.explosions.length - 1; i >= 0; i--) {
            const explosion = this.explosions[i];
            explosion.update();
            
            if (explosion.finished) {
                this.explosions.splice(i, 1);
            }
        }
    }
    
    checkCollisions() {
        // 弾と敵の衝突
        for (let i = this.bullets.length - 1; i >= 0; i--) {
            const bullet = this.bullets[i];
            
            for (let j = this.enemies.length - 1; j >= 0; j--) {
                const enemy = this.enemies[j];
                
                if (this.isColliding(bullet, enemy)) {
                    // 爆発エフェクト
                    this.explosions.push(new Explosion(enemy.x, enemy.y));
                    
                    // スコア加算
                    this.score += enemy.points;
                    
                    // パワーアップアイテムをランダムに生成
                    if (Math.random() < 0.3) {
                        this.powerUps.push(new PowerUp(enemy.x, enemy.y));
                    }
                    
                    // オブジェクト削除
                    this.bullets.splice(i, 1);
                    this.enemies.splice(j, 1);
                    break;
                }
            }
        }
        
        // プレイヤーと敵の衝突
        if (this.player) {
            for (let i = this.enemies.length - 1; i >= 0; i--) {
                const enemy = this.enemies[i];
                
                if (this.isColliding(this.player, enemy)) {
                    this.playerHit();
                    this.enemies.splice(i, 1);
                    break;
                }
            }
            
            // プレイヤーとパワーアップの衝突
            for (let i = this.powerUps.length - 1; i >= 0; i--) {
                const powerUp = this.powerUps[i];
                
                if (this.isColliding(this.player, powerUp)) {
                    this.powerLevel = Math.min(this.powerLevel + 1, 6);
                    this.powerUps.splice(i, 1);
                }
            }
        }
        
        this.updateUI();
    }
    
    isColliding(obj1, obj2) {
        return obj1.x < obj2.x + obj2.width &&
               obj1.x + obj1.width > obj2.x &&
               obj1.y < obj2.y + obj2.height &&
               obj1.y + obj1.height > obj2.y;
    }
    
    playerHit() {
        this.explosions.push(new Explosion(this.player.x, this.player.y));
        this.lives--;
        
        if (this.lives <= 0) {
            this.gameOver = true;
            document.getElementById('gameOver').style.display = 'block';
        } else {
            // プレイヤー復活
            this.player = new Player(50, this.canvas.height / 2);
        }
    }
    
    updateStars() {
        for (const star of this.stars) {
            star.x -= star.speed;
            if (star.x < 0) {
                star.x = this.canvas.width;
                star.y = Math.random() * this.canvas.height;
            }
        }
    }
    
    updateUI() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('lives').textContent = this.lives;
        
        // パワーメーター更新
        const segments = document.querySelectorAll('.power-segment');
        segments.forEach((segment, index) => {
            if (index < this.powerLevel) {
                segment.classList.add('active');
            } else {
                segment.classList.remove('active');
            }
        });
    }
    
    draw() {
        // 画面クリア
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 星の描画
        this.ctx.fillStyle = 'white';
        for (const star of this.stars) {
            this.ctx.beginPath();
            this.ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
            this.ctx.fill();
        }
        
        // ゲームオブジェクトの描画
        if (this.player && !this.gameOver) {
            this.player.draw(this.ctx);
        }
        
        this.bullets.forEach(bullet => bullet.draw(this.ctx));
        this.enemies.forEach(enemy => enemy.draw(this.ctx));
        this.powerUps.forEach(powerUp => powerUp.draw(this.ctx));
        this.explosions.forEach(explosion => explosion.draw(this.ctx));
    }
    
    gameLoop() {
        if (this.gameStarted && !this.gameOver) {
            this.handleInput();
            this.spawnEnemy();
            this.updateBullets();
            this.updateEnemies();
            this.updateExplosions();
            this.checkCollisions();
        }
        
        this.updateStars();
        this.draw();
        
        requestAnimationFrame(() => this.gameLoop());
    }
}

// プレイヤークラス
class Player {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 40;
        this.height = 20;
        this.speed = 5;
    }
    
    draw(ctx) {
        // プレイヤー機体の描画（グラディウスっぽいデザイン）
        ctx.fillStyle = '#00aaff';
        
        // メイン機体
        ctx.fillRect(this.x, this.y + 6, 30, 8);
        
        // ノーズ
        ctx.beginPath();
        ctx.moveTo(this.x + 30, this.y + 8);
        ctx.lineTo(this.x + 40, this.y + 10);
        ctx.lineTo(this.x + 30, this.y + 12);
        ctx.closePath();
        ctx.fill();
        
        // 翼
        ctx.fillRect(this.x + 5, this.y, 20, 4);
        ctx.fillRect(this.x + 5, this.y + 16, 20, 4);
        
        // エンジンの光
        ctx.fillStyle = '#ffaa00';
        ctx.fillRect(this.x - 5, this.y + 8, 8, 4);
    }
}

// 弾クラス
class Bullet {
    constructor(x, y, speed, angle) {
        this.x = x;
        this.y = y;
        this.width = 8;
        this.height = 3;
        this.speed = speed;
        this.angle = angle;
    }
    
    update() {
        this.x += this.speed;
        this.y += this.angle;
    }
    
    draw(ctx) {
        ctx.fillStyle = '#ffff00';
        ctx.fillRect(this.x, this.y, this.width, this.height);
    }
}

// 敵クラス
class Enemy {
    constructor(x, y, type = 'normal') {
        this.x = x;
        this.y = y;
        this.type = type;
        this.width = 30;
        this.height = 20;
        this.speed = type === 'fast' ? 4 : 2;
        this.points = type === 'fast' ? 200 : 100;
        this.waveOffset = Math.random() * Math.PI * 2;
    }
    
    update() {
        this.x -= this.speed;
        
        // 一部の敵は波状に移動
        if (this.type === 'fast') {
            this.y += Math.sin(Date.now() * 0.005 + this.waveOffset) * 2;
        }
    }
    
    draw(ctx) {
        const color = this.type === 'fast' ? '#ff4444' : '#44ff44';
        ctx.fillStyle = color;
        
        // 敵機体の描画
        ctx.fillRect(this.x, this.y + 6, 25, 8);
        
        // ノーズ
        ctx.beginPath();
        ctx.moveTo(this.x, this.y + 8);
        ctx.lineTo(this.x - 10, this.y + 10);
        ctx.lineTo(this.x, this.y + 12);
        ctx.closePath();
        ctx.fill();
        
        // 翼
        ctx.fillRect(this.x + 5, this.y, 15, 4);
        ctx.fillRect(this.x + 5, this.y + 16, 15, 4);
    }
}

// パワーアップクラス
class PowerUp {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 16;
        this.height = 16;
        this.speed = 1;
        this.rotation = 0;
    }
    
    update() {
        this.x -= this.speed;
        this.rotation += 0.1;
    }
    
    draw(ctx) {
        ctx.save();
        ctx.translate(this.x + this.width/2, this.y + this.height/2);
        ctx.rotate(this.rotation);
        
        ctx.fillStyle = '#ff6600';
        ctx.fillRect(-this.width/2, -this.height/2, this.width, this.height);
        
        ctx.fillStyle = '#ffaa00';
        ctx.fillRect(-this.width/4, -this.height/4, this.width/2, this.height/2);
        
        ctx.restore();
    }
}

// 爆発エフェクトクラス
class Explosion {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.particles = [];
        this.finished = false;
        this.timer = 0;
        this.maxTimer = 30;
        
        // パーティクル生成
        for (let i = 0; i < 10; i++) {
            this.particles.push({
                x: x + Math.random() * 20,
                y: y + Math.random() * 20,
                vx: (Math.random() - 0.5) * 8,
                vy: (Math.random() - 0.5) * 8,
                life: 1.0,
                decay: Math.random() * 0.05 + 0.02
            });
        }
    }
    
    update() {
        this.timer++;
        
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const particle = this.particles[i];
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.life -= particle.decay;
            
            if (particle.life <= 0) {
                this.particles.splice(i, 1);
            }
        }
        
        if (this.timer > this.maxTimer || this.particles.length === 0) {
            this.finished = true;
        }
    }
    
    draw(ctx) {
        for (const particle of this.particles) {
            ctx.globalAlpha = particle.life;
            ctx.fillStyle = `hsl(${Math.random() * 60}, 100%, 60%)`;
            ctx.fillRect(particle.x, particle.y, 4, 4);
        }
        ctx.globalAlpha = 1.0;
    }
}

// ゲーム開始
window.addEventListener('load', () => {
    new GradiusGame();
});