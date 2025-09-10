// Ambil elemen canvas dan context
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Ambil elemen UI
const startButton = document.getElementById('startButton');
const scoreDisplay = document.getElementById('scoreDisplay');
const livesDisplay = document.getElementById('livesDisplay');
const messageBox = document.getElementById('messageBox');
const messageText = document.getElementById('messageText');
const resetButton = document.getElementById('resetButton');

// Konstanta dan variabel game
const playerWidth = 30;
const playerHeight = 20;
const playerSpeed = 5;
const bulletWidth = 3;
const bulletHeight = 10;
const bulletSpeed = 5;
const enemyWidth = 30;
const enemyHeight = 20;
const enemyRowCount = 4;
const enemyColumnCount = 8;
let enemySpeed = 0.5; // Kecepatan musuh awal diperlambat
const enemyBulletSpeed = 3;

// Variabel game
let gameRunning = false;
let score = 0;
let lives = 3;
let gameOver = false;
let enemies = [];
let playerBullets = [];
let enemyBullets = [];
let level = 1;

// Variabel player
let player = {
    x: canvas.width / 2 - playerWidth / 2,
    y: canvas.height - 40,
    dx: 0
};

// Event Listeners
document.addEventListener("keydown", keyDownHandler, false);
document.addEventListener("keyup", keyUpHandler, false);
startButton.addEventListener('click', startGame);
resetButton.addEventListener('click', resetGame);

function keyDownHandler(e) {
    if (e.key === "Right" || e.key === "ArrowRight") {
        player.dx = playerSpeed;
    } else if (e.key === "Left" || e.key === "ArrowLeft") {
        player.dx = -playerSpeed;
    } else if (e.key === " ") {
        fireBullet();
    }
}

function keyUpHandler(e) {
    if (e.key === "Right" || e.key === "ArrowRight" || e.key === "Left" || e.key === "ArrowLeft") {
        player.dx = 0;
    }
}

function fireBullet() {
    playerBullets.push({
        x: player.x + playerWidth / 2 - bulletWidth / 2,
        y: player.y,
        status: 1
    });
}

function createEnemies() {
    enemies = [];
    for (let c = 0; c < enemyColumnCount; c++) {
        enemies[c] = [];
        for (let r = 0; r < enemyRowCount; r++) {
            enemies[c][r] = {
                x: c * (enemyWidth + 10) + 20,
                y: r * (enemyHeight + 10) + 20,
                status: 1
            };
        }
    }
}

function drawPlayer() {
    ctx.beginPath();
    ctx.rect(player.x, player.y, playerWidth, playerHeight);
    ctx.fillStyle = "#2ecc71";
    ctx.fill();
    ctx.closePath();
}

function drawEnemies() {
    for (let c = 0; c < enemyColumnCount; c++) {
        for (let r = 0; r < enemyRowCount; r++) {
            if (enemies[c][r].status === 1) {
                const enemy = enemies[c][r];
                ctx.beginPath();
                ctx.rect(enemy.x, enemy.y, enemyWidth, enemyHeight);
                ctx.fillStyle = "#e74c3c";
                ctx.fill();
                ctx.closePath();
            }
        }
    }
}

function drawBullets() {
    playerBullets.forEach(bullet => {
        if (bullet.status === 1) {
            ctx.beginPath();
            ctx.rect(bullet.x, bullet.y, bulletWidth, bulletHeight);
            ctx.fillStyle = "#f1c40f";
            ctx.fill();
            ctx.closePath();
        }
    });

    enemyBullets.forEach(bullet => {
        if (bullet.status === 1) {
            ctx.beginPath();
            ctx.rect(bullet.x, bullet.y, bulletWidth, bulletHeight);
            ctx.fillStyle = "#3498db";
            ctx.fill();
            ctx.closePath();
        }
    });
}

function moveObjects() {
    // Gerakkan pemain
    player.x += player.dx;
    if (player.x < 0) player.x = 0;
    if (player.x > canvas.width - playerWidth) player.x = canvas.width - playerWidth;

    // Gerakkan peluru pemain
    playerBullets.forEach(bullet => {
        bullet.y -= bulletSpeed;
    });

    // Gerakkan peluru musuh
    enemyBullets.forEach(bullet => {
        bullet.y += enemyBulletSpeed;
    });

    // Gerakkan musuh
    let moveDown = false;
    enemies.forEach(col => {
        col.forEach(enemy => {
            if (enemy.status === 1) {
                enemy.x += enemySpeed;
                if (enemy.x > canvas.width - enemyWidth - 10 || enemy.x < 10) {
                    moveDown = true;
                }
            }
        });
    });

    if (moveDown) {
        enemies.forEach(col => {
            col.forEach(enemy => {
                enemy.x = enemy.x > canvas.width - enemyWidth - 10 ? canvas.width - enemyWidth - 10 : 10;
                enemy.y += 20;
            });
        });
    }

    // Tembak musuh secara acak
    if (Math.random() < 0.01) { // Peluang 1% setiap frame
        let activeEnemies = [];
        enemies.forEach(col => {
            col.forEach(enemy => {
                if (enemy.status === 1) {
                    activeEnemies.push(enemy);
                }
            });
        });
        if (activeEnemies.length > 0) {
            const randomEnemy = activeEnemies[Math.floor(Math.random() * activeEnemies.length)];
            enemyBullets.push({
                x: randomEnemy.x + enemyWidth / 2 - bulletWidth / 2,
                y: randomEnemy.y + enemyHeight,
                status: 1
            });
        }
    }
}

function collisionDetection() {
    // Peluru pemain vs musuh
    playerBullets.forEach(bullet => {
        if (bullet.status === 1) {
            enemies.forEach(col => {
                col.forEach(enemy => {
                    if (enemy.status === 1) {
                        if (
                            bullet.x > enemy.x && bullet.x < enemy.x + enemyWidth &&
                            bullet.y > enemy.y && bullet.y < enemy.y + enemyHeight
                        ) {
                            bullet.status = 0;
                            enemy.status = 0;
                            score += 10;
                            scoreDisplay.textContent = `Skor: ${score}`;

                            // Tingkatkan level dan kecepatan musuh setelah skor 100
                            if (score >= 200 && level === 1) {
                                enemySpeed = 1.5;
                                level = 2;
                            }
                            
                            if (score === enemyRowCount * enemyColumnCount * 10) {
                                gameWin();
                            }
                        }
                    }
                });
            });
        }
    });

    // Peluru musuh vs pemain
    enemyBullets.forEach(bullet => {
        if (bullet.status === 1) {
            if (
                bullet.x > player.x && bullet.x < player.x + playerWidth &&
                bullet.y > player.y && bullet.y < player.y + playerHeight
            ) {
                bullet.status = 0;
                lives--;
                livesDisplay.textContent = `Nyawa: ${lives}`;
                if (lives === 0) {
                    gameLost();
                }
            }
        }
    });
}

function gameWin() {
    gameOver = true;
    gameRunning = false;
    showMessageBox('Anda Menang! 🎉', true);
}

function gameLost() {
    gameOver = true;
    gameRunning = false;
    showMessageBox('Game Over! 😭', true);
}

function showMessageBox(text, showResetButton) {
    messageText.textContent = text;
    messageBox.classList.remove('hidden');
    if (showResetButton) {
        resetButton.style.display = 'inline-block';
    } else {
        resetButton.style.display = 'none';
    }
}

function updateGame() {
    if (!gameRunning) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawPlayer();
    drawEnemies();
    drawBullets();
    moveObjects();
    collisionDetection();

    // Hapus peluru yang tidak lagi terlihat
    playerBullets = playerBullets.filter(b => b.y > 0);
    enemyBullets = enemyBullets.filter(b => b.y < canvas.height);

    if (!gameOver) {
        requestAnimationFrame(updateGame);
    }
}

function startGame() {
    startButton.style.display = 'none';
    messageBox.classList.add('hidden');
    gameRunning = true;
    gameOver = false;
    score = 0;
    lives = 3;
    scoreDisplay.textContent = `Skor: ${score}`;
    livesDisplay.textContent = `Nyawa: ${lives}`;
    player.x = canvas.width / 2 - playerWidth / 2;
    player.y = canvas.height - 40;
    player.dx = 0;
    playerBullets = [];
    enemyBullets = [];
    enemySpeed = 0.5; // Atur ulang kecepatan musuh
    level = 1;
    createEnemies();
    updateGame();
}

function resetGame() {
    messageBox.classList.add('hidden');
    startButton.style.display = 'inline-block';
    gameRunning = false;
    gameOver = false;
    score = 0;
    lives = 3;
    scoreDisplay.textContent = `Skor: ${score}`;
    livesDisplay.textContent = `Nyawa: ${lives}`;
    player.x = canvas.width / 2 - playerWidth / 2;
    player.y = canvas.height - 40;
    player.dx = 0;
    playerBullets = [];
    enemyBullets = [];
    enemySpeed = 0.5; // Atur ulang kecepatan musuh
    level = 1;
    createEnemies();
}

window.onload = () => {
    resetGame();
};
