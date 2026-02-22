let board = ['', '', '', '', '', '', '', '', ''];
        let currentPlayer = 'X';
        let gameActive = true;
        let gameMode = 'pvp'; // 'pvp' or 'ai'
        let scores = { x: 0, o: 0, draws: 0 };

        // Winning combinations
        const winningConditions = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
            [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
            [0, 4, 8], [2, 4, 6]              // Diagonals
        ];

        // DOM elements
        const cells = document.querySelectorAll('.cell');
        const statusDisplay = document.querySelector('.status');
        const resetBtn = document.getElementById('resetBtn');
        const modeBtns = document.querySelectorAll('.mode-btn');
        const xWinsDisplay = document.getElementById('xWins');
        const oWinsDisplay = document.getElementById('oWins');
        const drawsDisplay = document.getElementById('draws');

        // Initialize game
        function init() {
            cells.forEach(cell => {
                cell.addEventListener('click', handleCellClick);
            });
            resetBtn.addEventListener('click', resetGame);
            modeBtns.forEach(btn => {
                btn.addEventListener('click', handleModeChange);
            });
            updateScoreDisplay();
        }

        // Handle cell click
        function handleCellClick(e) {
            const cellIndex = parseInt(e.target.getAttribute('data-index'));

            if (board[cellIndex] !== '' || !gameActive) {
                return;
            }

            updateCell(cellIndex, currentPlayer);
            checkResult();

            // AI move if in AI mode
            if (gameMode === 'ai' && gameActive && currentPlayer === 'O') {
                setTimeout(makeAIMove, 500);
            }
        }

        // Update cell
        function updateCell(index, player) {
            board[index] = player;
            const cell = cells[index];
            cell.textContent = player;
            cell.classList.add('taken', player.toLowerCase());
        }

        // Check game result
        function checkResult() {
            let roundWon = false;
            let winningCombination = null;

            for (let i = 0; i < winningConditions.length; i++) {
                const [a, b, c] = winningConditions[i];
                if (board[a] === '' || board[b] === '' || board[c] === '') {
                    continue;
                }
                if (board[a] === board[b] && board[b] === board[c]) {
                    roundWon = true;
                    winningCombination = [a, b, c];
                    break;
                }
            }

            if (roundWon) {
                statusDisplay.textContent = `Player ${currentPlayer} Wins!`;
                gameActive = false;
                highlightWinningCells(winningCombination);
                updateScore(currentPlayer);
                return;
            }

            const roundDraw = !board.includes('');
            if (roundDraw) {
                statusDisplay.textContent = "It's a Draw!";
                gameActive = false;
                updateScore('draw');
                return;
            }

            currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
            statusDisplay.textContent = `Player ${currentPlayer}'s Turn`;
        }

        // Highlight winning cells
        function highlightWinningCells(combination) {
            combination.forEach(index => {
                cells[index].classList.add('winning');
            });
        }

        // AI Move (minimax algorithm with some randomness)
        function makeAIMove() {
            if (!gameActive) return;

            // Easy AI: Random move with occasional smart move
            if (Math.random() < 0.3) {
                // 30% chance of random move
                const emptyCells = board.map((cell, index) => cell === '' ? index : null).filter(val => val !== null);
                const randomIndex = emptyCells[Math.floor(Math.random() * emptyCells.length)];
                updateCell(randomIndex, 'O');
            } else {
                // 70% chance of smart move
                const bestMove = findBestMove();
                updateCell(bestMove, 'O');
            }

            checkResult();
        }

        // Find best move using minimax
        function findBestMove() {
            // Check if AI can win
            for (let i = 0; i < 9; i++) {
                if (board[i] === '') {
                    board[i] = 'O';
                    if (checkWinner('O')) {
                        board[i] = '';
                        return i;
                    }
                    board[i] = '';
                }
            }

            // Block player from winning
            for (let i = 0; i < 9; i++) {
                if (board[i] === '') {
                    board[i] = 'X';
                    if (checkWinner('X')) {
                        board[i] = '';
                        return i;
                    }
                    board[i] = '';
                }
            }

            // Take center if available
            if (board[4] === '') return 4;

            // Take a corner
            const corners = [0, 2, 6, 8];
            const availableCorners = corners.filter(i => board[i] === '');
            if (availableCorners.length > 0) {
                return availableCorners[Math.floor(Math.random() * availableCorners.length)];
            }

            // Take any available space
            const emptyCells = board.map((cell, index) => cell === '' ? index : null).filter(val => val !== null);
            return emptyCells[Math.floor(Math.random() * emptyCells.length)];
        }

        // Check if player has won
        function checkWinner(player) {
            return winningConditions.some(condition => {
                return condition.every(index => board[index] === player);
            });
        }

        // Update score
        function updateScore(winner) {
            if (winner === 'X') {
                scores.x++;
            } else if (winner === 'O') {
                scores.o++;
            } else {
                scores.draws++;
            }
            updateScoreDisplay();
        }

        // Update score display
        function updateScoreDisplay() {
            xWinsDisplay.textContent = scores.x;
            oWinsDisplay.textContent = scores.o;
            drawsDisplay.textContent = scores.draws;
        }

        // Reset game
        function resetGame() {
            board = ['', '', '', '', '', '', '', '', ''];
            currentPlayer = 'X';
            gameActive = true;
            statusDisplay.textContent = "Player X's Turn";

            cells.forEach(cell => {
                cell.textContent = '';
                cell.classList.remove('taken', 'x', 'o', 'winning');
            });
        }

        // Handle mode change
        function handleModeChange(e) {
            const mode = e.target.getAttribute('data-mode');
            gameMode = mode;

            modeBtns.forEach(btn => btn.classList.remove('active'));
            e.target.classList.add('active');

            resetGame();
            scores = { x: 0, o: 0, draws: 0 };
            updateScoreDisplay();
        }

        // Start the game
        init();