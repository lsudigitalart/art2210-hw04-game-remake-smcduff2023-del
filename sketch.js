// --- Game state and level variables ---
let gameState = 'start'; // 'start', 'playing', 'collided', 'levelComplete', 'gameOver'
let level;
const framesPerLevel = 1500;

// --- User-controlled rectangle variables ---
let rectX, rectY;
const rectSize = 50;
const moveSpeed = 50;

// --- Ellipses variables ---
let ellipses = [];
let levelFrameCount;

function setup() {
  createCanvas(windowWidth, windowHeight);
  noStroke();
  ellipseMode(RADIUS);
  rectMode(CENTER);
  textAlign(CENTER, CENTER);
}

function draw() {
  background(180);

  if (gameState === 'start') {
    displayMessage("Dodge The Balls!", 0, -50);
    displayMessage("Use Arrow Keys to Move! Good Luck!", 0, 100, 20);
    displayMessage("Click to Start", 0, 50, 32);

  } else if (gameState === 'playing') {
    // --- Draw and update the user-controlled rectangle ---
    fill(0, 100, 200);
    rect(rectX, rectY, rectSize, rectSize);

    // --- Update, draw, and check for collision on all ellipses ---
    for (let ellipse of ellipses) {
      ellipse.move();
      ellipse.bounce();
      ellipse.show();
      
      // Check for collision with the player
      if (ellipse.checkCollision(rectX, rectY, rectSize)) {
        gameState = 'collided'; // Trigger the collision sequence
      }
    }
    
    // --- Check for level completion ---
    levelFrameCount++;
    if (levelFrameCount >= framesPerLevel) {
      nextLevel();
    }
    
    // --- Display current level ---
    fill(0);
    textSize(24);
    textAlign(LEFT, TOP);
    text(`Level: ${level}`, 20, 40);

  } else if (gameState === 'collided') {
    // This state lasts for only one frame to create a red flash
    background(255, 0, 0);
    gameState = 'gameOver';

  } else if (gameState === 'levelComplete') {
    displayMessage(`Level ${level-1} Complete!`);
    displayMessage("Click to continue", 0, 50, 32);

  } else if (gameState === 'gameOver') {
    // Show the "Game Over" screen
    background(0); // Set background to black
    displayMessage("Game Over!", 0, -50, 64);
    displayMessage("Click to restart", 0, 50, 32);
  }
}

function keyPressed() {
  if (gameState === 'playing') {
    if (keyCode === LEFT_ARROW) rectX -= moveSpeed;
    if (keyCode === RIGHT_ARROW) rectX += moveSpeed;
    if (keyCode === UP_ARROW) rectY -= moveSpeed;
    if (keyCode === DOWN_ARROW) rectY += moveSpeed;
    
    rectX = constrain(rectX, rectSize / 2, width - rectSize / 2);
    rectY = constrain(rectY, rectSize / 2, height - rectSize / 2);
  }
}

function mouseClicked() {
  if (gameState === 'start' || gameState === 'gameOver') {
    startGame();
  } else if (gameState === 'levelComplete') {
    gameState = 'playing';
  }
}

function startGame() {
  level = 1;
  ellipses = [new BouncingEllipse()];
  rectX = width / 2;
  rectY = height / 2;
  levelFrameCount = 0;
  gameState = 'playing';
}

function nextLevel() {
  level++;
  ellipses.push(new BouncingEllipse());
  levelFrameCount = 0;
  gameState = 'levelComplete';
}

function displayMessage(message, xOffset = 0, yOffset = 0, size = 48) {
  fill(255); // Use white text for the game over screen
  if (gameState !== 'gameOver') fill(0); // Black text for other screens
  textSize(size);
  textAlign(CENTER, CENTER);
  text(message, width / 2 + xOffset, height / 2 + yOffset);
}

// The BouncingEllipse class with the new collision method
class BouncingEllipse {
  constructor() {
    this.size = random(20, 50);
    this.x = random(this.size, width - this.size);
    this.y = random(this.size, height - this.size);
    this.xSpeed = random(2, 6) * (random(1) > 0.5 ? 1 : -1);
    this.ySpeed = random(2, 6) * (random(1) > 0.5 ? 1 : -1);
    this.color = color(random(255), random(255), random(255));
  }

  move() { this.x += this.xSpeed; this.y += this.ySpeed; }

  bounce() {
    if (this.x > width - this.size || this.x < this.size) this.xSpeed *= -1;
    if (this.y > height - this.size || this.y < this.size) this.ySpeed *= -1;
  }

  show() { fill(this.color); ellipse(this.x, this.y, this.size, this.size); }

  // New method to check for collision with a rectangle
  checkCollision(rx, ry, rsize) {
    // Find the closest point on the rectangle to the ellipse's center
    let closestX = constrain(this.x, rx - rsize / 2, rx + rsize / 2);
    let closestY = constrain(this.y, ry - rsize / 2, ry + rsize / 2);

    // Calculate the distance between the closest point and the ellipse's center
    let distance = dist(this.x, this.y, closestX, closestY);

    // If the distance is less than the ellipse's radius, there's a collision
    return distance < this.size;
  }
}