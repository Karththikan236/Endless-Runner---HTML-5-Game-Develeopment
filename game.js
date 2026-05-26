const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = 900;
canvas.height = 400;

let player;
let obstacles;
let coins;

let gameSpeed;
let score;
let coinScore;
let gameRunning;

let bgX = 0;

const scoreDisplay = document.getElementById("score");
const coinDisplay = document.getElementById("coins");

let animationFrame = 0;

let obstacleTimer = 0;
let nextObstacleTime = 120;

let coinTimer = 0;
let nextCoinTime = 90;

let animationId;



const bgImage = new Image();
bgImage.src = "https://shorturl.fm/dMiC7";

const obstacleImg = new Image();
obstacleImg.src = "c:/Users/Karthik/Downloads/obstacles.png";

const run1 = new Image();
run1.src = "c:/Users/Karthik/Downloads/run1.png";

const run2 = new Image();
run2.src = "c:/Users/Karthik/Downloads/run2.png";



function initGame() {

  player = {
    x: 100,
    y: 280,
    width: 70,
    height: 70,
    dy: 0,
    gravity: 0.6,
    jumpPower: -14,
    grounded: true
  };

  obstacles = [];
  coins = [];

  gameSpeed = 6;

  score = 0;
  coinScore = 0;

  scoreDisplay.innerText = score;
  coinDisplay.innerText = coinScore;

  gameRunning = true;

  bgX = 0;

  obstacleTimer = 0;
  nextObstacleTime = 120;

  coinTimer = 0;
  nextCoinTime = 90;

  animationFrame = 0;

  update();
}



document.getElementById("startBtn").addEventListener("click", () => {
  if (!gameRunning) {
    cancelAnimationFrame(animationId);
    initGame();
  }
});



document.getElementById("restartBtn").addEventListener("click", () => {
  cancelAnimationFrame(animationId);
  initGame();
});



document.addEventListener("keydown", e => {
  if (e.code === "Space" && player.grounded && gameRunning) {
    player.dy = player.jumpPower;
    player.grounded = false;
  }
});



function drawBackground() {

  bgX -= 2;

  if (bgX <= -canvas.width) {
    bgX = 0;
  }

  ctx.drawImage(bgImage, bgX, 0, canvas.width, canvas.height);
  ctx.drawImage(bgImage, bgX + canvas.width, 0, canvas.width, canvas.height);
}



function update() {

  if (!gameRunning) return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  drawBackground();



  // PLAYER PHYSICS
  player.y += player.dy;
  player.dy += player.gravity;

  if (player.y + player.height >= 350) {
    player.y = 350 - player.height;
    player.dy = 0;
    player.grounded = true;
  }



  // RUN ANIMATION
  animationFrame++;

  let currentImage = (animationFrame % 20 < 10) ? run1 : run2;

  ctx.drawImage(currentImage, player.x, player.y, player.width, player.height);



  // OBSTACLES SPAWN
  obstacleTimer++;

  if (obstacleTimer > nextObstacleTime) {

    obstacles.push({
      x: canvas.width,
      y: 300,
      width: 50,
      height: 50
    });

    obstacleTimer = 0;
    nextObstacleTime = Math.floor(Math.random() * 80) + 120;
  }



  // COINS SPAWN (floating)
  coinTimer++;

  if (coinTimer > nextCoinTime) {

    coins.push({
      x: canvas.width,
      y: Math.floor(Math.random() * 120) + 180,
      size: 25
    });

    coinTimer = 0;
    nextCoinTime = Math.floor(Math.random() * 60) + 80;
  }



  // OBSTACLES UPDATE
  obstacles.forEach((obstacle, index) => {

    obstacle.x -= gameSpeed;

    ctx.drawImage(obstacleImg, obstacle.x, obstacle.y, obstacle.width, obstacle.height);



    // COLLISION (GAME OVER)
    if (
      player.x < obstacle.x + obstacle.width &&
      player.x + player.width > obstacle.x &&
      player.y < obstacle.y + obstacle.height &&
      player.y + player.height > obstacle.y
    ) {

      gameRunning = false;

      cancelAnimationFrame(animationId);

      setTimeout(() => {
        alert("GAME OVER\nScore: " + score + "\nCoins: " + coinScore);
      }, 100);
    }



    if (obstacle.x + obstacle.width < 0) {
      obstacles.splice(index, 1);
      score++;
      scoreDisplay.innerText = score;
    }
  });



  // COINS UPDATE
  coins.forEach((coin, index) => {

    coin.x -= gameSpeed;

    // draw coin
    ctx.beginPath();
    ctx.arc(coin.x, coin.y, coin.size / 2, 0, Math.PI * 2);
    ctx.fillStyle = "gold";
    ctx.fill();
    ctx.strokeStyle = "orange";
    ctx.stroke();



    // collision with player
    if (
      player.x < coin.x + coin.size &&
      player.x + player.width > coin.x &&
      player.y < coin.y + coin.size &&
      player.y + player.height > coin.y
    ) {

      coins.splice(index, 1);

      coinScore++;

      coinDisplay.innerText = coinScore;
    }



    if (coin.x + coin.size < 0) {
      coins.splice(index, 1);
    }
  });



  // GROUND
  ctx.fillStyle = "#654321";
  ctx.fillRect(0, 350, canvas.width, 50);



  animationId = requestAnimationFrame(update);
}