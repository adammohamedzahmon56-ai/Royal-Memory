let gameMode = 1; 
let targetScore = 1;
let player1Name = "", player2Name = "";
let scores = [0, 0];
let currentPlayer = 0;
let flippedCards = [];
let canFlip = true;
let aiMemory = {}; 

const myImages = [
    'image/Egypt.jpg', 'image/At Night.jpeg', 'image/Dragon One.jpg', 
    'image/Dragon Two.jpg', 'image/joker.jpeg', 'image/build.jpeg', 
    'image/download.jpg', 'image/download (1).jpg', 'image/gata.jpg', 'image/games.jpg'
];

const deck = [...myImages, ...myImages];

function showRounds(mode) {
    gameMode = mode;
    document.getElementById('start-screen').style.display = 'none';
    document.getElementById('rounds-screen').style.display = 'flex';
}

function setRounds(r) {
    targetScore = r;
    document.getElementById('rounds-screen').style.display = 'none';
    document.getElementById('names-screen').style.display = 'flex';
    if(gameMode === 1) {
        document.getElementById('p2-name').value = "Smart AI";
        document.getElementById('p2-name').disabled = true;
    }
}

function startGame() {
    player1Name = document.getElementById('p1-name').value || "Player 1";
    player2Name = document.getElementById('p2-name').value || "Player 2";
    
    document.getElementById('display-p1-name').innerText = player1Name;
    document.getElementById('display-p2-name').innerText = player2Name;
    document.getElementById('turn-text').innerText = `${player1Name}'s Turn`;
    
    document.getElementById('names-screen').style.display = 'none';
    document.getElementById('game-screen').style.display = 'block';
    
    initBoard();
}

function initBoard() {
    const grid = document.getElementById('card-grid');
    const shuffled = deck.sort(() => Math.random() - 0.5);
    
    shuffled.forEach((img, index) => {
        const card = document.createElement('div');
        card.className = 'card';
        card.dataset.img = img;
        card.dataset.index = index;
        card.innerHTML = `
            <div class="front" style="background-image: url('${img}')"></div>
            <div class="back"></div>
        `;
        card.onclick = handleFlip;
        grid.appendChild(card);
    });
}

function handleFlip() {
    if (!canFlip || this.classList.contains('flipped') || flippedCards.length >= 2) return;

    this.classList.add('flipped');
    flippedCards.push(this);
    aiMemory[this.dataset.index] = this.dataset.img;

    if (flippedCards.length === 2) {
        checkMatch();
    }
}

function checkMatch() {
    canFlip = false;
    const [c1, c2] = flippedCards;

    if (c1.dataset.img === c2.dataset.img) {
        scores[currentPlayer]++;
        updateUI();
        delete aiMemory[c1.dataset.index];
        delete aiMemory[c2.dataset.index];
        
        flippedCards = [];
        if (checkWin()) return;
        
        canFlip = true;
        if (gameMode === 1 && currentPlayer === 1) setTimeout(aiThink, 600);
    } else {
        setTimeout(() => {
            c1.classList.remove('flipped');
            c2.classList.remove('flipped');
            flippedCards = [];
            switchPlayer();
            canFlip = true;
            if (gameMode === 1 && currentPlayer === 1) aiThink();
        }, 1000);
    }
}

function switchPlayer() {
    currentPlayer = currentPlayer === 0 ? 1 : 0;
    document.querySelectorAll('.player-box').forEach(p => p.classList.toggle('active'));
    document.getElementById('turn-text').innerText = `${currentPlayer === 0 ? player1Name : player2Name}'s Turn`;
}

function updateUI() {
    document.getElementById('score1').innerText = scores[0];
    document.getElementById('score2').innerText = scores[1];
}

function checkWin() {
    if (scores[currentPlayer] >= targetScore) {
        document.getElementById('win-modal').style.display = 'flex';
        document.getElementById('winner-name').innerText = `Winner: ${currentPlayer === 0 ? player1Name : player2Name} 🏆`;
        return true;
    }
    return false;
}

function aiThink() {
    const cards = Array.from(document.querySelectorAll('.card:not(.flipped)'));
    if (cards.length === 0) return;

    let c1, c2;
    let keys = Object.keys(aiMemory);

    // AI searches memory for pairs
    for (let i = 0; i < keys.length; i++) {
        for (let j = i + 1; j < keys.length; j++) {
            if (aiMemory[keys[i]] === aiMemory[keys[j]]) {
                c1 = document.querySelector(`[data-index="${keys[i]}"]`);
                c2 = document.querySelector(`[data-index="${keys[j]}"]`);
            }
        }
    }

    if (!c1) {
        c1 = cards[Math.floor(Math.random() * cards.length)];
        let matchIdx = Object.keys(aiMemory).find(k => aiMemory[k] === c1.dataset.img && k != c1.dataset.index);
        if (matchIdx) {
            c2 = document.querySelector(`[data-index="${matchIdx}"]`);
        } else {
            const others = cards.filter(c => c !== c1);
            c2 = others[Math.floor(Math.random() * others.length)];
        }
    }

    setTimeout(() => c1.click(), 400);
    setTimeout(() => c2.click(), 1000);
}