// board
let board;
let boardWidth = 360;
let boardHeight = 640;
let context;

// bird
let birdWidth = 34 // width/height ratio = 408/228 = 17/12
let birdHeight = 24
let birdX = boardWidth / 8
let birdY = boardHeight / 2
// let bridimg

let birdImgs = []
let birdIndex = 0

let bird = {
    x: birdX,
    y: birdY,
    width: birdWidth,
    height: birdHeight
}

// pipes
let pipesArray = []
let pipesWidth = 64 // width/height ratio = 384/3072 = 1/8
let pipesHeight = 512
let pipesX = boardWidth
let pipesY = 0

let topPipeImg;
let bottomPipeImg;

// game physics
let velocityX = -2 // pipes moving left speed
let velocityY = 0 // bird jump speed
let gravity = 0.4 //

let gameOver = false
let score = 0
let highScore = localStorage.getItem("HighScore") || 0

// bgms
let wingSound = new Audio('./assets/bgm/sfx_wing.wav')
let hitSound = new Audio('./assets/bgm/sfx_hit.wav')
let bgm = new Audio('./assets/bgm/bgm_mario.mp3')
bgm.loop = true
let fallDie = new Audio('./assets/bgm/sfx_die.wav')
let pointSound = new Audio('./assets/bgm/sfx_point.wav')
pointSound.volume = 0.4

window.onload = function () {
    board = document.querySelector('#board')
    board.width = boardWidth
    board.height = boardHeight
    context = board.getContext('2d') // used for drawing on board

    // draw flappy bird
    // context.fillStyle = "green"
    // context.fillRect(bird.x, bird.y, bird.width, bird.height)

    //load image
    // birdImg = new Image()
    // birdImg.src = './assets/photos/flappybird.png'
    // birdImg.onload = function () {
    //     context.drawImage(birdImg, bird.x, bird.y, bird.width, bird.height)
    // }
    for (let i = 0; i < 4; i++) {
        let birdimg = new Image()
        birdimg.src = `./assets/photos/flappybird${i}.png`
        birdImgs.push(birdimg)
    }

    topPipeImg = new Image()
    topPipeImg.src = './assets/photos/toppipe.png'

    bottomPipeImg = new Image()
    bottomPipeImg.src = './assets/photos/bottompipe.png'

    requestAnimationFrame(update)
    setInterval(placePipe, 1500) // every 1.5s
    setInterval(animateBird, 100) // every 1/10s
    document.addEventListener("keydown", movebird)
    document.addEventListener("click", clickMoveBird)

}

function update() {
    requestAnimationFrame(update)
    if (gameOver) {
        return
    }
    context.clearRect(0, 0, board.width, board.height)

    // bird
    velocityY += gravity
    // bird.y += velocityY
    bird.y = Math.max(bird.y + velocityY, 0) // apply gravity to the bird and set a limit to the top 
    // context.drawImage(birdImg, bird.x, bird.y, bird.width, bird.height)
    context.drawImage(birdImgs[birdIndex], bird.x, bird.y, bird.width, bird.height)
    // birdIndex++ // increment to next frame
    // birdIndex %= birdImgs.length // 0 1 2 3  0 1 2 3 ...

    if (bird.y > boardHeight) {
        gameOver = true
        fallDie.play()
    }

    // pipes
    for (let i = 0; i < pipesArray.length; i++) {
        let pipe = pipesArray[i]
        pipe.x += velocityX
        context.drawImage(pipe.img, pipe.x, pipe.y, pipe.width, pipe.height)

        if (!pipe.passed && bird.x > pipe.x + pipe.width) {
            score += 0.5 // because there are two pipes so 0.5*2 = 1 for each pipes 
            if(score > highScore){
                highScore = score
                localStorage.setItem("HighScore",highScore)
            }
            pointSound.play()
            pipe.passed = true
        }

        if (detectCollision(bird, pipe)) {
            hitSound.play()
            gameOver = true
        }
    }

    // clear pipe
    while (pipesArray.length && pipesArray[0].x < -pipesWidth) {
        pipesArray.shift()
    }

    // score
    context.fillStyle = "white"
    context.font = "45px sans-serif"
    context.fillText(score, 315, 45)

    // highscore
    context.fillStyle = "white"
    context.font = "45px sans-serif"
    context.fillText(highScore, 15, 45)

    if (gameOver) {
        context.fillText("GAME OVER", 40, 300)
        bgm.pause()
        bgm.currentTime = 0
    }
}

function animateBird() {
    birdIndex++ // increment to next frame
    birdIndex %= birdImgs.length // 0 1 2 3  0 1 2 3 ...
}

function placePipe() {

    if (gameOver) {
        return
    }
    // (0-1) * pipeHeight/2
    // 0 -> -128 (pipesHeight/4)
    // 1 -> -128 - 256 (pipesHeight/4 - pipesHeight/2) = -3/4 pipesHeight
    let randomPipeY = pipesY - pipesHeight / 4 - Math.random() * (pipesHeight / 2);
    let openingSpace = board.height / 4

    let topPipe = {
        img: topPipeImg,
        x: pipesX,
        y: randomPipeY,
        width: pipesWidth,
        height: pipesHeight,
        passed: false
    }
    pipesArray.push(topPipe)

    let bottomPipe = {
        img: bottomPipeImg,
        x: pipesX,
        y: randomPipeY + pipesHeight + openingSpace,
        width: pipesWidth,
        height: pipesHeight,
        passed: false
    }
    pipesArray.push(bottomPipe)
}

function movebird(e) {
    if (e.code == "Space" || e.code == "ArrowUp") {
        velocityY = -6 // jump
        if (bgm.pause) {
            bgm.play()
        }
        wingSound.play()

        if (gameOver) { //reset
            bird.y = birdY
            pipesArray = []
            score = 0
            gameOver = false
        }
    }
}

function clickMoveBird() {
    velocityY = -6 // jump
    if (bgm.pause) {
        bgm.play()
    }
    wingSound.play()

    if (gameOver) { //reset
        bird.y = birdY
        pipesArray = []
        score = 0
        gameOver = false
    }

}

function detectCollision(a, b) {
    return a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y
}