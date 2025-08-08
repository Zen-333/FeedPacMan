
let board;
const rowCount = 21;
const columnCount = 19;
const tileSize = 32;
const boardWidth = columnCount * tileSize;
const boardHeight = rowCount * tileSize;
let context;

let maxFood = 15;
let maxGhost = 6;
let maxX = 544;
let minX = 32;

let blueGhostImage;
let redGhostImage;
let orangeGhostImage;
let pinkGhostImage;

let ghostImages;

let pacmanUpImage;

let wallImage;

const tileMap = [
    "                   ",
    "X                 X",
    "X                 X",
    "X                 X",
    "X                 X",
    "X                 X",
    "X                 X",
    "X                 X",
    "X                 X",
    "X                 X",
    "X                 X",
    "X                 X",
    "X                 X",
    "X                 X",
    "X                 X",
    "X                 X",
    "X                 X",
    "X                 X",
    "X                 X",
    "X                 X",
    "X        P        X"
];

const walls = new Set();
const foods = new Set();
const ghosts = new Set();
let pacman;

const directions = ['U', 'D', 'L', 'R'];
let score = 0;
let lives = 3;
let gameOver = false;

window.onload = function()
{
    board = document.getElementById('board');
    board.height = boardHeight;
    board.width = boardWidth;
    context = board.getContext('2d');

    loadImages();
    loadMap();


    update();

    document.addEventListener("keyup", movePacman)

}

function loadImages()
{
    wallImage = new Image();
    wallImage.src = "./wall.png";

    blueGhostImage = new Image();
    blueGhostImage.src = "./blueGhost.png";

    redGhostImage = new Image();
    redGhostImage.src = "./redGhost.png";

    orangeGhostImage = new Image();
    orangeGhostImage.src = "./orangeGhost.png";

    pinkGhostImage = new Image();
    pinkGhostImage.src = "./pinkGhost.png";

    pacmanUpImage = new Image();
    pacmanUpImage.src = "./pacmanUp.png";

    ghostImages = [blueGhostImage, redGhostImage, orangeGhostImage, pinkGhostImage];

}

function loadMap()
{
    walls.clear();
    foods.clear();
    ghosts.clear();

    for(let r = 0; r < rowCount; r++)
    {
        for(let c = 0; c < columnCount; c++)
        {
            const row = tileMap[r];
            const tileMapChar = row[c];

            const x = c * tileSize;
            const y = r * tileSize;

            if(tileMapChar == 'X')
            {
                const wall = new Block(wallImage, x, y, tileSize, tileSize);
                walls.add(wall);
            }
            else if(tileMapChar == 'P')
            {
                pacman = new Block(pacmanUpImage, x, y, tileSize, tileSize);
            }
        }
    }

    spawnFoodGhost();
}

function randomX()
{
    let randX = Math.floor(Math.random() * 19);
    randX = randX * tileSize
    if(randX <= 0)
    {
        randX = 32;
    }
    if(randX > maxX)
    {
        randX = maxX;
    }

    return randX;
}

async function spawnFoodGhost()
{
    for(let r = 0; r < maxGhost; r++)
    {
        let ImageIndex = Math.floor(Math.random() * ghostImages.length);
        let IM = ghostImages[ImageIndex];

        const ghost = new Block(IM, randomX(), 32 , tileSize, tileSize);
        ghosts.add(ghost);
        ghost.updateDirection("D");

        await new Promise(resolve => setTimeout(resolve, 1000));
    }

    for(let r = 0; r < maxFood; r++)
    {
        const food = new Block(null, randomX()+14, 32+14, 4, 4);
        foods.add(food);
        food.updateDirection("D");

        await new Promise(resolve => setTimeout(resolve, 1000));
    }

}

function update()
{
    if(gameOver)
    {
        return;
    }

    move();
    draw();
    setTimeout(update, 60);
    //requestAnimationFrame(update);
}

function draw()
{
    context.clearRect(0, 0, board.width, board.height);
    context.drawImage(pacman.image, pacman.x, pacman.y, pacman.width, pacman.height);

    for(let wall of walls.values())
    {
        context.drawImage(wall.image, wall.x, wall.y, wall.width, wall.height);
    }

    for(let ghost of ghosts.values())
    {
        context.drawImage(ghost.image ,ghost.x, ghost.y, ghost.width, ghost.height);
    }

    context.fillStyle = "white";
    for(let food of foods.values())
    {
        context.fillRect(food.x, food.y, food.width, food.height);
    }

    context.fillStyle = "white";
    context.font ="14px sans-serif";
    if (gameOver)
    {
        context.fillText("Game Over: " + String(score), tileSize/2, tileSize/2);
    }else
    {
        context.fillText("x" + String(lives) + " " + String(score), tileSize/2, tileSize/2);
    }
}

function removeToTheTop(a)
{
    a.y = 32;
    a.x = randomX();
}

function move()
{
    pacman.x += pacman.velocityX;
    pacman.y += pacman.velocityY;

    if(pacman.x < 32 || pacman.x > maxX)
    {
        pacman.x -= pacman.velocityX;
        pacman.y -= pacman.velocityY;
    }

    for(let ghost of ghosts.values())
    {
        if(collision(ghost, pacman))
        {
            lives -= 1;
            if(lives == 0)
            {
                gameOver = true;
                return;
            }
            removeToTheTop(ghost);
            return;
        }

        ghost.x += ghost.velocityX;
        ghost.y += ghost.velocityY;


        if(ghost.y > pacman.y)
        {
            removeToTheTop(ghost);
        }
    }


    for(let food of foods.values())
    {
        if(collision(food, pacman))
        {
            score += 10;
        }

        food.x += food.velocityX;
        food.y += food.velocityY;


        if(food.y > pacman.y)
        {
            removeToTheTop(food);
        }
    }

}

function movePacman(e)
{
    if(gameOver)
    {
        loadMap();

        lives = 3;
        score = 0;
        gameOver = false;
        update();
        return;
    }

    if(e.code == "ArrowLeft" || e.code == "KeyA")
    {
        pacman.updateDirection('L');
    }
    else if(e.code == "ArrowRight" || e.code == "KeyD")
    {
        pacman.updateDirection('R');
    }

}

function collision(a, b)
{
    return a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y;
}

class Block
{
    constructor(image, x, y, width, height)
    {
        this.image = image;
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;

        this.startX = x;
        this.startY = y;

        this.direction = 'R';
        this.velocityX = 0;
        this.velocityY = 0;
    }

    updateDirection(directions)
    {
        const prevDirection = this.direction;
        this.direction = directions;
        this.updateVelocity();
        this.x += this.velocityX;
        this.y += this.velocityY;

        for(let wall of walls.values())
        {
            if(collision(this, wall))
            {
                this.x -= this.velocityX;
                this.y -= this.velocityY;
                this.direction = prevDirection;
                this.updateVelocity();
                return;
            }
        }
    }

    updateVelocity()
    {
        if(this.direction == 'R')
        {
            this.velocityX = tileSize/4;
        }
        else if(this.direction == 'L')
        {
            this.velocityX = -tileSize/4;
        }
        else if(this.direction == 'D')
        {
            this.velocityX = 0;
            this.velocityY = tileSize/4;
        }
    }

    reset()
    {
        this.x = this.startX;
        this.y = this.startY;
    }
}