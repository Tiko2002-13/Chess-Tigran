import moveValidation from "./moveValidation";
import isCheck from "./isCheck";

function isMate(board, selectedPlayer, kingRow, kingCell) {
  const king = selectedPlayer === "white" ? "white-king" : "black-king";
  
  // Check all 8 possible king moves (8 directions)
  const kingMoves = [
    [kingRow + 1, kingCell],     // down
    [kingRow - 1, kingCell],     // up
    [kingRow, kingCell + 1],     // right
    [kingRow, kingCell - 1],     // left
    [kingRow + 1, kingCell + 1], // down-right
    [kingRow + 1, kingCell - 1], // down-left
    [kingRow - 1, kingCell + 1], // up-right
    [kingRow - 1, kingCell - 1]  // up-left
  ];

  // Check if king can escape by moving
  for (const [newRow, newCell] of kingMoves) {
    // Check if move is within board bounds
    if (newRow >= 0 && newRow < 8 && newCell >= 0 && newCell < 8) {
      // Check if this is a valid move for the king
      if (moveValidation(king, board, [kingRow, kingCell], [newRow, newCell])) {
        // Simulate the move
        const testBoard = board.map((row) => row.slice());
        testBoard[kingRow][kingCell] = null;
        testBoard[newRow][newCell] = king;
        
        // Check if king would still be in check after this move
        if (!isCheck(testBoard, selectedPlayer)) {
          // King can escape - not checkmate
          return false;
        }
      }
    }
  }

  // Check if any other piece can block or capture the attacking piece
  // First, find ALL pieces attacking the king
  const opponentColor = selectedPlayer === "white" ? "black" : "white";
  const attackingPieces = [];

  for (let i = 0; i < board.length; i++) {
    for (let j = 0; j < board[i].length; j++) {
      if (board[i][j]) {
        const piece = board[i][j];
        const color = piece.split("-")[0];
        if (color === opponentColor) {
          if (moveValidation(piece, board, [i, j], [kingRow, kingCell])) {
            attackingPieces.push({ piece, position: [i, j] });
          }
        }
      }
    }
  }

  // If there are multiple attackers (double check), king MUST move - blocking/capturing won't help
  if (attackingPieces.length > 1) {
    // We already checked if king can move above - if we got here, king can't escape
    // So it's checkmate
    return true;
  }

  // If there's a single attacking piece, check if we can capture or block it
  if (attackingPieces.length === 1) {
    const { piece: attackingPiece, position: attackingPos } = attackingPieces[0];
    const [attRow, attCol] = attackingPos;

    // Try to capture the attacking piece
    for (let i = 0; i < board.length; i++) {
      for (let j = 0; j < board[i].length; j++) {
        if (board[i][j]) {
          const piece = board[i][j];
          const color = piece.split("-")[0];
          if (color === selectedPlayer && piece !== king) {
            if (moveValidation(piece, board, [i, j], [attRow, attCol])) {
              // Simulate capturing the attacker
              const testBoard = board.map((row) => row.slice());
              testBoard[attRow][attCol] = piece;
              testBoard[i][j] = null;
              
              if (!isCheck(testBoard, selectedPlayer)) {
                // Can capture attacker - not checkmate
                return false;
              }
            }
          }
        }
      }
    }

    // Try to block the attack (only if attacker is not a knight or pawn)
    // Safety check: ensure attackingPiece is valid
    if (!attackingPiece || typeof attackingPiece !== 'string' || !attackingPiece.includes('-')) {
      // Can't determine attacker type, skip blocking logic
    } else {
      const [attFigure] = attackingPiece.split("-").slice(1);
      if (attFigure !== "knight" && attFigure !== "pawn") {
        // Calculate squares between attacker and king
        const rowStep = attRow === kingRow ? 0 : (attRow > kingRow ? -1 : 1);
        const cellStep = attCol === kingCell ? 0 : (attCol > kingCell ? -1 : 1);
        
        let blockRow = kingRow + rowStep;
        let blockCell = kingCell + cellStep;
        
        // Safety check: ensure we don't loop infinitely
        let iterations = 0;
        const maxIterations = 10;
        
        while ((blockRow !== attRow || blockCell !== attCol) && iterations < maxIterations) {
          // Check bounds
          if (blockRow < 0 || blockRow >= 8 || blockCell < 0 || blockCell >= 8) {
            break;
          }
          
          // Try to place a piece on this blocking square
          for (let i = 0; i < board.length; i++) {
            for (let j = 0; j < board[i].length; j++) {
              if (board[i][j]) {
                const piece = board[i][j];
                // Safety check: ensure piece is a valid string
                if (!piece || typeof piece !== 'string' || !piece.includes('-')) {
                  continue;
                }
                const color = piece.split("-")[0];
                if (color === selectedPlayer && piece !== king) {
                  if (moveValidation(piece, board, [i, j], [blockRow, blockCell])) {
                    // Simulate blocking
                    const testBoard = board.map((row) => row.slice());
                    testBoard[blockRow][blockCell] = piece;
                    testBoard[i][j] = null;
                    
                    if (!isCheck(testBoard, selectedPlayer)) {
                      // Can block - not checkmate
                      return false;
                    }
                  }
                }
              }
            }
          }
          blockRow += rowStep;
          blockCell += cellStep;
          iterations++;
        }
      }
    }
  }

  // No escape found - it's checkmate
  return true;
}

export default isMate;
