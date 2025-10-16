// Chess game implementation

class Piece {
    constructor(type, color) {
        this.type = type; // 'pawn', 'rook', 'knight', 'bishop', 'queen', 'king'
        this.color = color; // 'white', 'black'
        this.hasMoved = false;
    }

    getSymbol() {
        const symbols = {
            'pawn': this.color === 'white' ? '♙' : '♟',
            'rook': this.color === 'white' ? '♖' : '♜',
            'knight': this.color === 'white' ? '♘' : '♞',
            'bishop': this.color === 'white' ? '♗' : '♝',
            'queen': this.color === 'white' ? '♕' : '♛',
            'king': this.color === 'white' ? '♔' : '♚'
        };
        return symbols[this.type];
    }

    getPossibleMoves(board, row, col) {
        // This will be implemented for each piece type
        return [];
    }
}

class Pawn extends Piece {
    constructor(color) {
        super('pawn', color);
    }

    getPossibleMoves(board, row, col) {
        const moves = [];
        const direction = this.color === 'white' ? -1 : 1;
        const startRow = this.color === 'white' ? 6 : 1;

        // Forward move
        if (board[row + direction] && !board[row + direction][col]) {
            moves.push([row + direction, col]);
            // Double move from starting position
            if (row === startRow && board[row + 2 * direction] && !board[row + 2 * direction][col]) {
                moves.push([row + 2 * direction, col]);
            }
        }

        // Captures
        for (let dc = -1; dc <= 1; dc += 2) {
            if (board[row + direction] && board[row + direction][col + dc] &&
                board[row + direction][col + dc].color !== this.color) {
                moves.push([row + direction, col + dc]);
            }
        }

        // En passant
        if (row === (this.color === 'white' ? 3 : 4)) {
            for (let dc = -1; dc <= 1; dc += 2) {
                const adjacentPiece = board[row][col + dc];
                if (adjacentPiece && adjacentPiece.type === 'pawn' &&
                    adjacentPiece.color !== this.color && adjacentPiece.enPassant) {
                    moves.push([row + direction, col + dc]);
                }
            }
        }

        return moves;
    }
}

class Rook extends Piece {
    constructor(color) {
        super('rook', color);
    }

    getPossibleMoves(board, row, col) {
        const moves = [];
        const directions = [[0, 1], [0, -1], [1, 0], [-1, 0]];

        for (const [dr, dc] of directions) {
            for (let i = 1; i < 8; i++) {
                const newRow = row + dr * i;
                const newCol = col + dc * i;

                if (newRow < 0 || newRow > 7 || newCol < 0 || newCol > 7) break;

                if (!board[newRow][newCol]) {
                    moves.push([newRow, newCol]);
                } else {
                    if (board[newRow][newCol].color !== this.color) {
                        moves.push([newRow, newCol]);
                    }
                    break;
                }
            }
        }

        return moves;
    }
}

class Knight extends Piece {
    constructor(color) {
        super('knight', color);
    }

    getPossibleMoves(board, row, col) {
        const moves = [];
        const knightMoves = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];

        for (const [dr, dc] of knightMoves) {
            const newRow = row + dr;
            const newCol = col + dc;

            if (newRow >= 0 && newRow <= 7 && newCol >= 0 && newCol <= 7) {
                if (!board[newRow][newCol] || board[newRow][newCol].color !== this.color) {
                    moves.push([newRow, newCol]);
                }
            }
        }

        return moves;
    }
}

class Bishop extends Piece {
    constructor(color) {
        super('bishop', color);
    }

    getPossibleMoves(board, row, col) {
        const moves = [];
        const directions = [[1, 1], [1, -1], [-1, 1], [-1, -1]];

        for (const [dr, dc] of directions) {
            for (let i = 1; i < 8; i++) {
                const newRow = row + dr * i;
                const newCol = col + dc * i;

                if (newRow < 0 || newRow > 7 || newCol < 0 || newCol > 7) break;

                if (!board[newRow][newCol]) {
                    moves.push([newRow, newCol]);
                } else {
                    if (board[newRow][newCol].color !== this.color) {
                        moves.push([newRow, newCol]);
                    }
                    break;
                }
            }
        }

        return moves;
    }
}

class Queen extends Piece {
    constructor(color) {
        super('queen', color);
    }

    getPossibleMoves(board, row, col) {
        const rook = new Rook(this.color);
        const bishop = new Bishop(this.color);
        return [...rook.getPossibleMoves(board, row, col), ...bishop.getPossibleMoves(board, row, col)];
    }
}

class King extends Piece {
    constructor(color) {
        super('king', color);
    }

    getPossibleMoves(board, row, col) {
        const moves = [];
        const kingMoves = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];

        for (const [dr, dc] of kingMoves) {
            const newRow = row + dr;
            const newCol = col + dc;

            if (newRow >= 0 && newRow <= 7 && newCol >= 0 && newCol <= 7) {
                if (!board[newRow][newCol] || board[newRow][newCol].color !== this.color) {
                    moves.push([newRow, newCol]);
                }
            }
        }

        // Castling
        if (!this.hasMoved) {
            // Kingside castling
            if (board[row][7] && board[row][7].type === 'rook' && !board[row][7].hasMoved &&
                !board[row][5] && !board[row][6]) {
                moves.push([row, 6]);
            }
            // Queenside castling
            if (board[row][0] && board[row][0].type === 'rook' && !board[row][0].hasMoved &&
                !board[row][1] && !board[row][2] && !board[row][3]) {
                moves.push([row, 2]);
            }
        }

        return moves;
    }
}

class ChessGame {
    constructor() {
        this.board = this.initializeBoard();
        this.currentPlayer = 'white';
        this.selectedSquare = null;
        this.gameOver = false;
        this.moveHistory = [];
        this.enPassantTarget = null;
        this.pendingPromotion = null;
        this.initializeBoard();
        this.renderBoard();
        this.setupEventListeners();
    }

    initializeBoard() {
        const board = Array(8).fill().map(() => Array(8).fill(null));

        // Place pawns
        for (let col = 0; col < 8; col++) {
            board[1][col] = new Pawn('black');
            board[6][col] = new Pawn('white');
        }

        // Place other pieces
        const pieceOrder = ['rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'];
        for (let col = 0; col < 8; col++) {
            const whitePieceType = pieceOrder[col];
            const blackPieceType = pieceOrder[col];

            switch (whitePieceType) {
                case 'rook': board[7][col] = new Rook('white'); break;
                case 'knight': board[7][col] = new Knight('white'); break;
                case 'bishop': board[7][col] = new Bishop('white'); break;
                case 'queen': board[7][col] = new Queen('white'); break;
                case 'king': board[7][col] = new King('white'); break;
            }

            switch (blackPieceType) {
                case 'rook': board[0][col] = new Rook('black'); break;
                case 'knight': board[0][col] = new Knight('black'); break;
                case 'bishop': board[0][col] = new Bishop('black'); break;
                case 'queen': board[0][col] = new Queen('black'); break;
                case 'king': board[0][col] = new King('black'); break;
            }
        }

        return board;
    }

    renderBoard() {
        const boardElement = document.getElementById('chess-board');
        boardElement.innerHTML = '';

        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const square = document.createElement('div');
                square.className = `square ${(row + col) % 2 === 0 ? 'white' : 'black'}`;
                square.dataset.row = row;
                square.dataset.col = col;

                if (this.board[row][col]) {
                    square.textContent = this.board[row][col].getSymbol();
                    square.classList.add('piece');
                }

                boardElement.appendChild(square);
            }
        }

        this.updateUI();
    }

    setupEventListeners() {
        document.getElementById('chess-board').addEventListener('click', (e) => {
            if (this.gameOver) return;

            const square = e.target.closest('.square');
            if (!square) return;

            const row = parseInt(square.dataset.row);
            const col = parseInt(square.dataset.col);

            this.handleSquareClick(row, col);
        });

        document.getElementById('reset-btn').addEventListener('click', () => {
            this.resetGame();
        });

        document.getElementById('undo-btn').addEventListener('click', () => {
            this.undoMove();
        });

        // Promotion modal event listeners
        document.querySelectorAll('.promotion-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const pieceType = e.target.dataset.piece;
                this.completePromotion(pieceType);
            });
        });
    }

    handleSquareClick(row, col) {
        if (this.selectedSquare) {
            const [selectedRow, selectedCol] = this.selectedSquare;

            if (selectedRow === row && selectedCol === col) {
                // Deselect
                this.selectedSquare = null;
                this.clearHighlights();
                return;
            }

            // Try to move
            if (this.isValidMove(selectedRow, selectedCol, row, col)) {
                this.makeMove(selectedRow, selectedCol, row, col);
                this.selectedSquare = null;
                this.clearHighlights();
                this.checkGameState();
                return;
            }
        }

        // Select piece
        if (this.board[row][col] && this.board[row][col].color === this.currentPlayer) {
            this.selectedSquare = [row, col];
            this.highlightMoves(row, col);
        } else {
            this.selectedSquare = null;
            this.clearHighlights();
        }
    }

    isValidMove(fromRow, fromCol, toRow, toCol) {
        const piece = this.board[fromRow][fromCol];
        if (!piece) return false;

        const possibleMoves = piece.getPossibleMoves(this.board, fromRow, fromCol);
        if (!possibleMoves.some(([r, c]) => r === toRow && c === toCol)) return false;

        // Simulate the move to check if it leaves the king in check
        const originalPiece = this.board[toRow][toCol];
        this.board[toRow][toCol] = piece;
        this.board[fromRow][fromCol] = null;

        const kingInCheck = this.isInCheck(piece.color);

        // Undo the move
        this.board[fromRow][fromCol] = piece;
        this.board[toRow][toCol] = originalPiece;

        if (kingInCheck) return false;

        // Additional validation for king moves
        if (piece.type === 'king') {
            // King cannot move to a square under attack
            if (this.isSquareUnderAttack(toRow, toCol, piece.color === 'white' ? 'black' : 'white')) {
                return false;
            }

            // Castling validation
            if (Math.abs(fromCol - toCol) === 2) {
                // Cannot castle if king is in check
                if (this.isInCheck(piece.color)) return false;

                // Check if squares king moves through are under attack
                const direction = toCol > fromCol ? 1 : -1;
                for (let col = fromCol + direction; col !== toCol; col += direction) {
                    if (this.isSquareUnderAttack(fromRow, col, piece.color === 'white' ? 'black' : 'white')) {
                        return false;
                    }
                }
            }
        }

        return true;
    }

    makeMove(fromRow, fromCol, toRow, toCol) {
        const piece = this.board[fromRow][fromCol];
        const capturedPiece = this.board[toRow][toCol];

        // Store move for undo
        this.moveHistory.push({
            from: [fromRow, fromCol],
            to: [toRow, toCol],
            piece: piece,
            capturedPiece: capturedPiece,
            enPassantTarget: this.enPassantTarget
        });

        // Handle en passant
        if (piece.type === 'pawn' && Math.abs(fromCol - toCol) === 1 && !capturedPiece) {
            // En passant capture
            const direction = piece.color === 'white' ? 1 : -1;
            this.board[toRow - direction][toCol] = null;
        }

        // Handle castling
        if (piece.type === 'king' && Math.abs(fromCol - toCol) === 2) {
            const isKingside = toCol > fromCol;
            const rookCol = isKingside ? 7 : 0;
            const newRookCol = isKingside ? 5 : 3;
            this.board[toRow][newRookCol] = this.board[toRow][rookCol];
            this.board[toRow][rookCol] = null;
            this.board[toRow][newRookCol].hasMoved = true;
        }

        // Move piece
        this.board[toRow][toCol] = piece;
        this.board[fromRow][fromCol] = null;
        piece.hasMoved = true;

        // Set en passant target
        this.enPassantTarget = null;
        if (piece.type === 'pawn' && Math.abs(fromRow - toRow) === 2) {
            piece.enPassant = true;
            this.enPassantTarget = [toRow, toCol];
        } else {
            // Clear en passant flags
            for (let r = 0; r < 8; r++) {
                for (let c = 0; c < 8; c++) {
                    if (this.board[r][c] && this.board[r][c].type === 'pawn') {
                        this.board[r][c].enPassant = false;
                    }
                }
            }
        }

        // Handle promotion
        if (piece.type === 'pawn' && (toRow === 0 || toRow === 7)) {
            this.pendingPromotion = { row: toRow, col: toCol, color: piece.color };
            this.showPromotionModal();
            return; // Don't switch turns yet
        }

        this.currentPlayer = this.currentPlayer === 'white' ? 'black' : 'white';
        this.renderBoard();
    }

    highlightMoves(row, col) {
        this.clearHighlights();
        const square = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
        square.classList.add('selected');

        const piece = this.board[row][col];
        const possibleMoves = piece.getPossibleMoves(this.board, row, col);

        for (const [r, c] of possibleMoves) {
            if (this.isValidMove(row, col, r, c)) {
                const moveSquare = document.querySelector(`[data-row="${r}"][data-col="${c}"]`);
                moveSquare.classList.add('possible-move');
            }
        }
    }

    clearHighlights() {
        document.querySelectorAll('.selected, .possible-move').forEach(square => {
            square.classList.remove('selected', 'possible-move');
        });
    }

    checkGameState() {
        if (this.isInCheck(this.currentPlayer)) {
            if (this.isCheckmate(this.currentPlayer)) {
                this.gameOver = true;
                this.updateUI(`Schaakmat! ${this.currentPlayer === 'white' ? 'Zwart' : 'Wit'} wint!`);
            } else {
                this.updateUI(`Schaak! Beurt: ${this.currentPlayer === 'white' ? 'Wit' : 'Zwart'}`);
            }
        } else if (this.isStalemate(this.currentPlayer)) {
            this.gameOver = true;
            this.updateUI('Remise door patstelling!');
        } else {
            this.updateUI(`Beurt: ${this.currentPlayer === 'white' ? 'Wit' : 'Zwart'}`);
        }
    }

    isInCheck(color) {
        const kingPos = this.findKing(color);
        const opponentColor = color === 'white' ? 'black' : 'white';

        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                if (piece && piece.color === opponentColor) {
                    const moves = piece.getPossibleMoves(this.board, row, col);
                    if (moves.some(([r, c]) => r === kingPos[0] && c === kingPos[1])) {
                        return true;
                    }
                }
            }
        }
        return false;
    }

    isCheckmate(color) {
        if (!this.isInCheck(color)) return false;

        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                if (piece && piece.color === color) {
                    const moves = piece.getPossibleMoves(this.board, row, col);
                    for (const [r, c] of moves) {
                        // Try the move
                        const originalPiece = this.board[r][c];
                        this.board[r][c] = piece;
                        this.board[row][col] = null;

                        const stillInCheck = this.isInCheck(color);

                        // Undo the move
                        this.board[row][col] = piece;
                        this.board[r][c] = originalPiece;

                        if (!stillInCheck) return false;
                    }
                }
            }
        }
        return true;
    }

    isStalemate(color) {
        if (this.isInCheck(color)) return false;

        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                if (piece && piece.color === color) {
                    const moves = piece.getPossibleMoves(this.board, row, col);
                    if (moves.length > 0) return false;
                }
            }
        }
        return true;
    }

    findKing(color) {
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                if (this.board[row][col] && this.board[row][col].type === 'king' && this.board[row][col].color === color) {
                    return [row, col];
                }
            }
        }
        return null;
    }

    isSquareUnderAttack(row, col, attackerColor) {
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                const piece = this.board[r][c];
                if (piece && piece.color === attackerColor) {
                    const moves = piece.getPossibleMoves(this.board, r, c);
                    if (moves.some(([mr, mc]) => mr === row && mc === col)) {
                        return true;
                    }
                }
            }
        }
        return false;
    }

    updateUI(status = '') {
        const turnIndicator = document.querySelector('.turn-indicator');
        const statusElement = document.querySelector('.status');

        if (status) {
            statusElement.textContent = `Status: ${status}`;
        } else {
            turnIndicator.textContent = `Beurt: ${this.currentPlayer === 'white' ? 'Wit' : 'Zwart'}`;
            statusElement.textContent = 'Status: Spel bezig';
        }
    }

    resetGame() {
        this.board = this.initializeBoard();
        this.currentPlayer = 'white';
        this.selectedSquare = null;
        this.gameOver = false;
        this.moveHistory = [];
        this.enPassantTarget = null;
        this.renderBoard();
        this.clearHighlights();
    }

    undoMove() {
        if (this.moveHistory.length === 0) return;

        const lastMove = this.moveHistory.pop();
        const { from, to, piece, capturedPiece, enPassantTarget } = lastMove;

        // Undo the move
        this.board[from[0]][from[1]] = piece;
        this.board[to[0]][to[1]] = capturedPiece;

        // Undo en passant
        if (piece.type === 'pawn' && Math.abs(from[1] - to[1]) === 1 && !capturedPiece) {
            const direction = piece.color === 'white' ? 1 : -1;
            this.board[to[0] - direction][to[1]] = new Pawn(piece.color === 'white' ? 'black' : 'white');
        }

        // Undo castling
        if (piece.type === 'king' && Math.abs(from[1] - to[1]) === 2) {
            const isKingside = to[1] > from[1];
            const rookCol = isKingside ? 5 : 3;
            const originalRookCol = isKingside ? 7 : 0;
            this.board[to[0]][originalRookCol] = this.board[to[0]][rookCol];
            this.board[to[0]][rookCol] = null;
        }

        this.currentPlayer = this.currentPlayer === 'white' ? 'black' : 'white';
        this.enPassantTarget = enPassantTarget;
        this.renderBoard();
        this.clearHighlights();
    }

    showPromotionModal() {
        const modal = document.getElementById('promotion-modal');
        modal.style.display = 'block';
    }

    completePromotion(pieceType) {
        const { row, col, color } = this.pendingPromotion;
        let newPiece;

        switch (pieceType) {
            case 'queen':
                newPiece = new Queen(color);
                break;
            case 'rook':
                newPiece = new Rook(color);
                break;
            case 'bishop':
                newPiece = new Bishop(color);
                break;
            case 'knight':
                newPiece = new Knight(color);
                break;
        }

        this.board[row][col] = newPiece;
        this.pendingPromotion = null;

        // Hide modal
        const modal = document.getElementById('promotion-modal');
        modal.style.display = 'none';

        // Switch turns and continue
        this.currentPlayer = this.currentPlayer === 'white' ? 'black' : 'white';
        this.renderBoard();
        this.checkGameState();
    }
}

// Initialize the game when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new ChessGame();
});
