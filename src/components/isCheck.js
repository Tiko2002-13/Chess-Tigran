import moveValidation from './moveValidation';

function isCheck(board,selectedPlayer) {
    const king = selectedPlayer === 'white' ? 'white-king' : 'black-king';
    const kingRow = board.findIndex(row => row.includes(king));
    
    // Safety check: if king not found, return false (shouldn't happen in normal gameplay)
    if (kingRow === -1) {
        return false;
    }
    
    const kingCell = board[kingRow].findIndex(cell => cell === king);
    
    // Safety check: if king cell not found, return false
    if (kingCell === -1) {
        return false;
    }
    
    for(let i = 0; i < board.length; i++) {
        for(let j = 0; j < board[i].length; j++) {
            if(board[i][j]) {
                const piece = board[i][j];
                // Safety check: ensure piece is a valid string
                if (!piece || typeof piece !== 'string' || !piece.includes('-')) {
                    continue;
                }
                const color = piece.split('-')[0];
                if(color !== selectedPlayer) {
                    if(moveValidation(piece, board, [i, j], [kingRow, kingCell])) return [kingRow, kingCell];
                } 
            }
        }
    }
    return false;
}

export default isCheck;