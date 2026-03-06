document.addEventListener('DOMContentLoaded', () => {
    const boardElement = document.getElementById('board');
    const cells = document.querySelectorAll('.cell');
    const statusElement = document.getElementById('status');
    const resetBtn = document.getElementById('reset-btn');
    const pauseBtn = document.getElementById('pause-btn');
    const fullResetBtn = document.getElementById('full-reset-btn');
    const xWinsDisplay = document.getElementById('x-wins');
    const oWinsDisplay = document.getElementById('o-wins');
    const playerXInput = document.getElementById('player-x-name');
    const playerOInput = document.getElementById('player-o-name');

    let currentPlayer = 'X';
    let gameState = ["", "", "", "", "", "", "", "", ""];
    let gameActive = true;
    let isPaused = false;
    let scoreX = 0;
    let scoreO = 0;

    const winningConditions = [
        [0, 1, 2],
        [3, 4, 5],
        [6, 7, 8],
        [0, 3, 6],
        [1, 4, 7],
        [2, 5, 8],
        [0, 4, 8],
        [2, 4, 6]
    ];

    const victoryMessages = [
        "{winner} DESTRUIU {loser}! 🏆",
        "Apostar no {loser} foi um erro... {winner} ganha! 😎",
        "{winner} é um gênio, {loser} precisa de mais treino! 🧠",
        "FÁCIL DEMAIS para o {winner}! Sinto muito {loser}. 🔥",
        "{winner} no topo! {loser} no chão... 🥇",
        "Alguém pare o {winner}! Humilhação total para {loser}!",
        "Lenda: {winner}. Coadjuvante: {loser}. ✨",
        "{winner} deu aula! {loser} foi o aluno reprovado. 📚"
    ];

    const getPlayerName = (symbol) => {
        let name = symbol === 'X' ? playerXInput.value.trim() : playerOInput.value.trim();
        if (name === "") return symbol === 'X' ? 'Corinthians' : 'Palmeiras';
        return name;
    };

    const getRandomVictoryMessage = (winnerName, loserName) => {
        const randomIndex = Math.floor(Math.random() * victoryMessages.length);
        return victoryMessages[randomIndex]
            .replace("{winner}", winnerName)
            .replace("{loser}", loserName);
    };

    const handleCellClick = (clickedCellEvent) => {
        const clickedCell = clickedCellEvent.target;
        const clickedCellIndex = parseInt(clickedCell.getAttribute('data-index'));

        if (gameState[clickedCellIndex] !== "" || !gameActive || isPaused) {
            return;
        }

        handleCellPlayed(clickedCell, clickedCellIndex);
        handleResultValidation();
    };

    const handleCellPlayed = (clickedCell, clickedCellIndex) => {
        gameState[clickedCellIndex] = currentPlayer;
        clickedCell.classList.add(currentPlayer.toLowerCase());
    };

    const handleResultValidation = () => {
        let roundWon = false;
        let winningLine = null;

        for (let i = 0; i < winningConditions.length; i++) {
            const winCondition = winningConditions[i];
            let a = gameState[winCondition[0]];
            let b = gameState[winCondition[1]];
            let c = gameState[winCondition[2]];

            if (a === '' || b === '' || c === '') {
                continue;
            }
            if (a === b && b === c) {
                roundWon = true;
                winningLine = winCondition;
                break;
            }
        }

        if (roundWon) {
            const winnerSymbol = currentPlayer;
            const loserSymbol = currentPlayer === 'X' ? 'O' : 'X';
            const winnerName = getPlayerName(winnerSymbol);
            const loserName = getPlayerName(loserSymbol);

            if (winnerSymbol === 'X') {
                scoreX++;
                xWinsDisplay.innerText = scoreX;
            } else {
                scoreO++;
                oWinsDisplay.innerText = scoreO;
            }

            const winMessage = getRandomVictoryMessage(winnerName, loserName);
            statusElement.innerHTML = `<span class="win-msg">${winMessage}</span>`;
            statusElement.className = `status-box ${winnerSymbol.toLowerCase()}-turn`;
            highlightWinner(winningLine);
            gameActive = false;
            return;
        }

        let roundDraw = !gameState.includes("");
        if (roundDraw) {
            statusElement.innerHTML = "Empate! Ninguém prestou... 🤡";
            statusElement.className = "status-box draw";
            gameActive = false;
            return;
        }

        handlePlayerChange();
    };

    const handlePlayerChange = () => {
        currentPlayer = currentPlayer === "X" ? "O" : "X";
        const display = document.getElementById('current-player-display');
        if (display) {
            display.innerText = getPlayerName(currentPlayer);
        }
        statusElement.className = `status-box ${currentPlayer.toLowerCase()}-turn`;
    };

    const highlightWinner = (indices) => {
        indices.forEach(index => {
            document.querySelector(`[data-index="${index}"]`).classList.add('winning-cell');
        });
    };

    const handlePauseGame = () => {
        if (!gameActive) return;

        isPaused = !isPaused;
        if (isPaused) {
            statusElement.dataset.previousState = statusElement.innerHTML;
            statusElement.dataset.previousClass = statusElement.className;
            statusElement.innerHTML = "Jogo Pausado ⏸️";
            statusElement.classList.add('paused');
            boardElement.classList.add('paused');
            pauseBtn.innerText = "Continuar Jogo";
        } else {
            statusElement.innerHTML = statusElement.dataset.previousState;
            statusElement.className = statusElement.dataset.previousClass;
            boardElement.classList.remove('paused');
            pauseBtn.innerText = "Pausar Jogo";
        }
    };

    const handleRestartGame = () => {
        gameActive = true;
        isPaused = false;
        currentPlayer = "X";
        gameState = ["", "", "", "", "", "", "", "", ""];

        statusElement.innerHTML = `Vez de: <span id="current-player-display">${getPlayerName('X')}</span>`;
        statusElement.className = "status-box x-turn";
        boardElement.classList.remove('paused');
        pauseBtn.innerText = "Pausar Jogo";

        cells.forEach(cell => {
            cell.classList.remove('x');
            cell.classList.remove('o');
            cell.classList.remove('winning-cell');
        });
    };

    const handleFullReset = () => {
        scoreX = 0;
        scoreO = 0;
        xWinsDisplay.innerText = "0";
        oWinsDisplay.innerText = "0";
        handleRestartGame();
    };

    // Validar e atualizar display em tempo real
    const validateAndUpdateInput = (input, symbol) => {
        if (input.value.length > 30) {
            input.value = input.value.substring(0, 30);
        }
        if (currentPlayer === symbol && gameActive && !isPaused) {
            const display = document.getElementById('current-player-display');
            if (display) display.innerText = input.value || (symbol === 'X' ? 'Corinthians' : 'Palmeiras');
        }
    };

    playerXInput.addEventListener('input', () => validateAndUpdateInput(playerXInput, 'X'));
    playerOInput.addEventListener('input', () => validateAndUpdateInput(playerOInput, 'O'));

    cells.forEach(cell => cell.addEventListener('click', handleCellClick));
    resetBtn.addEventListener('click', handleRestartGame);
    pauseBtn.addEventListener('click', handlePauseGame);
    fullResetBtn.addEventListener('click', handleFullReset);
});
