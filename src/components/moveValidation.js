import movements from "./Movements";

function Rakirovka(isKing, rowDifference, cellDifference, oldRow, oldCell, newRow, newCell, board, color, hasKingMoved, hasRookMoved) {
   
    
    if(!isKing || rowDifference !== 0 || cellDifference !== 2) {
        return false;
    }
    
    
    if(hasKingMoved[color]) {
        return false;
    }
    

    const isKingside = newCell > oldCell; 
    const rookCol = isKingside ? 7 : 0;
    const rookRow = color === 'white' ? 7 : 0;
    
    // Check if rook is at expected position
    const rook = board[rookRow] && board[rookRow][rookCol];
    if(rook !== `${color}-rook`) {
        return false;
    }
    
    // Check if rook has moved
    if(isKingside && hasRookMoved[color].kingside) {
        return false;
    }
    if(!isKingside && hasRookMoved[color].queenside) {
        return false;
    }
    
    // Check if path is clear between king and rook
    const minCol = Math.min(oldCell, rookCol);
    const maxCol = Math.max(oldCell, rookCol);
    for(let col = minCol + 1; col < maxCol; col++) {
        if(board[oldRow][col] !== null) {
            return false;
        }
    }
    
    // Calculate rook's new position (next to king)
    const rookNewCol = isKingside ? newCell - 1 : newCell + 1;
    
    return {
        isRakirovka: true,
        color: color,
        kingNewPlace: [newRow, newCell],
        rookNewPlace: [oldRow, rookNewCol],
        rookOldPlace: [rookRow, rookCol]
    };
}

function isPathClear(oldRow, oldCell, newRow, newCell, board) {
    // Safety check: validate coordinates are within bounds
    if (oldRow < 0 || oldRow >= 8 || oldCell < 0 || oldCell >= 8 ||
        newRow < 0 || newRow >= 8 || newCell < 0 || newCell >= 8) {
        return false;
    }
    
    const rowStep = newRow === oldRow ? 0 : (newRow > oldRow ? 1 : -1);
    const cellStep = newCell === oldCell ? 0 : (newCell > oldCell ? 1 : -1);
    
    let currentRow = oldRow + rowStep;
    let currentCell = oldCell + cellStep;
    

    while (currentRow !== newRow || currentCell !== newCell) {
        // Safety check: ensure we're still within bounds
        if (currentRow < 0 || currentRow >= 8 || currentCell < 0 || currentCell >= 8) {
            return false;
        }
        
        if (board[currentRow] && board[currentRow][currentCell] !== null) {
            return false; 
        }
        currentRow += rowStep;
        currentCell += cellStep;
    }
    return true; 
}

function moveValidation(piece, board, oldPos, newPos, hasKingMoved = {white: false, black: false}, hasRookMoved = {white: {kingside: false, queenside: false}, black: {kingside: false, queenside: false}}) {
    // Safety checks for invalid coordinates
    const [oldRow,oldCell] = oldPos;
    const [newRow,newCell] = newPos;
    
    // Check if coordinates are within board bounds
    if (oldRow < 0 || oldRow >= 8 || oldCell < 0 || oldCell >= 8) {
        return false;
    }
    if (newRow < 0 || newRow >= 8 || newCell < 0 || newCell >= 8) {
        return false;
    }
    
    // Check if piece exists at old position
    if (!board[oldRow] || !board[oldRow][oldCell]) {
        return false;
    }
    
    // Safety check: ensure piece is a valid string
    if (!piece || typeof piece !== 'string' || !piece.includes('-')) {
        return false;
    }
    
    const [color, figure] = piece.split("-");
    const pieceAvailableMoves = movements(figure);

    const newPosPiece = board[newRow] ? board[newRow][newCell] : null;

    const newPieceColor = newPosPiece ? newPosPiece.split("-")[0] : null;
    //const newPieceFigure = newPosPiece ? newPosPiece.split("-")[1] : null;

    const rowDifference = newRow - oldRow;
    const cellDifference = Math.abs(oldCell - newCell);

    const isPawn = figure === 'pawn';
    const isKnight = figure === 'knight';
    const isBishop = figure === 'bishop';
    const isQueen = figure === 'queen';
    const isRook = figure === 'rook';
    const isWhite = color === 'white';
    const isKing = figure === 'king';

    // Check for castling first (king moves exactly 2 squares horizontally)
    if(isKing && rowDifference === 0 && cellDifference === 2) {
        const castlingResult = Rakirovka(isKing, rowDifference, cellDifference, oldRow, oldCell, newRow, newCell, board, color, hasKingMoved, hasRookMoved);
        if(castlingResult) {
            return castlingResult;
        }
    }
   

    if(!newPosPiece && !isKnight) {
        if(!rowDifference) {

            if(cellDifference === 1 && pieceAvailableMoves.canGoSide) {
               return true;
            } else if(cellDifference > 1 && pieceAvailableMoves.canGoSide && !pieceAvailableMoves.canHitOneSquareOnly) {

                if (isPathClear(oldRow, oldCell, newRow, newCell, board)) {
                    return true;
                }
                return false;
            } 
            return false;
        } 

        if(rowDifference && !cellDifference) {

            if(rowDifference === 1 && pieceAvailableMoves.canGoTop) {
                return true;
             } else if(rowDifference > 1 && pieceAvailableMoves.canGoTop && !pieceAvailableMoves.canHitOneSquareOnly) {
                 if (isPathClear(oldRow, oldCell, newRow, newCell, board)) {
                     return true;
                 }
                 return false;
             } else if(rowDifference === -1 && pieceAvailableMoves.canGoBack) {
                return true;
             } else if(rowDifference < -1 && pieceAvailableMoves.canGoBack && !pieceAvailableMoves.canHitOneSquareOnly) {
                 if (isPathClear(oldRow, oldCell, newRow, newCell, board)) {
                     return true;
                 }
                 return false;
            } else if(isPawn && isWhite && (rowDifference === -1 && oldRow === 1)) {
             
                if (rowDifference === -1 && !isPathClear(oldRow, oldCell, newRow, newCell, board)) {
                    return false;
                }
                return {isPawn: true, isWhite: true};
            
            } else if(isPawn && !isWhite && (rowDifference === 1 && oldRow === 6)) {
             
                if (rowDifference === 1 && !isPathClear(oldRow, oldCell, newRow, newCell, board)) {
                    return false;
                }
                return {isPawn: true, isWhite: false};
            
            }  else if(isPawn && isWhite && (rowDifference === -1 || (rowDifference === -2 && oldRow === 6))) {
             
                if (rowDifference === -2 && !isPathClear(oldRow, oldCell, newRow, newCell, board)) {
                    return false;
                }
                return true;
            } else if(isPawn && !isWhite && (rowDifference === 1 || (rowDifference === 2 && oldRow === 1))) {
 
                if (rowDifference === 2 && !isPathClear(oldRow, oldCell, newRow, newCell, board)) {
                    return false;
                }
                return true;
            } 
            return false;
        }

        if(rowDifference && cellDifference && Math.abs(rowDifference) === cellDifference) {
         
            if(isPawn) {
                return false;
            }

            if (!isPathClear(oldRow, oldCell, newRow, newCell, board)) {
                return false;
            }

            if(pieceAvailableMoves.canGoDiagonal && !pieceAvailableMoves.canHitOneSquareOnly) {
                return true;
            } else if(Math.abs(rowDifference) === 1 && cellDifference === 1 && pieceAvailableMoves.canGoDiagonal) {
  
                return true;
            }
        }
        return false;
    }

    if(newPieceColor === color) {
        return false;
    }
    
    

    if((isBishop || isQueen) && Math.abs(rowDifference) === cellDifference) {
        if (!isPathClear(oldRow, oldCell, newRow, newCell, board)) {
            return false;
        }
    }


    if((isQueen || isRook) && (!cellDifference && rowDifference)) {
        if (!isPathClear(oldRow, oldCell, newRow, newCell, board)) {
            return false;
        }
    }


    if((isQueen || isRook) && (cellDifference && !rowDifference)) {
        if (!isPathClear(oldRow, oldCell, newRow, newCell, board)) {
            return false;
        }
    }

    if((isKnight || isBishop) && (!rowDifference || !cellDifference)) {
        return false;
    }
   

    if(isKnight && ((Math.abs(rowDifference) === 2 && cellDifference === 1) || (Math.abs(rowDifference) === 1 && cellDifference === 2))) {
        return true;
    }
    if(isKnight) return false;
    
    if(!rowDifference) {
    
        if(cellDifference === 1 && pieceAvailableMoves.canHitSide) {
           return true;
        } else if(cellDifference > 1 && pieceAvailableMoves.canHitSide && !pieceAvailableMoves.canHitOneSquareOnly) {
     
            if (isPathClear(oldRow, oldCell, newRow, newCell, board)) {
                return true;
            }
        } 
        return false;
    } 
    
    if(rowDifference && !cellDifference) {

        if(rowDifference === 1 && pieceAvailableMoves.canHitTop) {
            return true;
         } else if(rowDifference > 1 && pieceAvailableMoves.canHitTop && !pieceAvailableMoves.canHitOneSquareOnly) {

             if (isPathClear(oldRow, oldCell, newRow, newCell, board)) {
                 return true;
             }
         } else if(rowDifference === -1 && pieceAvailableMoves.canHitBack) {
            return true;
         } else if(rowDifference < -1 && pieceAvailableMoves.canHitBack && !pieceAvailableMoves.canHitOneSquareOnly) {

             if (isPathClear(oldRow, oldCell, newRow, newCell, board)) {
                 return true;
             }
        }
        return false;
    }

    if(rowDifference && cellDifference) {
        // Check for pawn diagonal capture with promotion
        // White pawn at row 1 (second rank) capturing to row 0 (first rank)
        if(isPawn && isWhite && oldRow === 1 && newRow === 0 && cellDifference === 1 && rowDifference === -1) {
            if(board[newRow][newCell] && board[newRow][newCell].split('-')[0] !== color) {
                return {isPawn: true, isWhite: true};
            }
            return false;
        }
        
        // Black pawn at row 6 (seventh rank) capturing to row 7 (eighth rank)
        if(isPawn && !isWhite && oldRow === 6 && newRow === 7 && cellDifference === 1 && rowDifference === 1) {
            if(board[newRow][newCell] && board[newRow][newCell].split('-')[0] !== color) {
                return {isPawn: true, isWhite: false};
            }
            return false;
        }
        
        // Regular pawn diagonal capture
        if(isPawn && Math.abs(rowDifference) === 1 && cellDifference === 1) {
            const forwardDirection = isWhite ? -1 : 1;
            if(rowDifference === forwardDirection && pieceAvailableMoves.canHitDiagonal) {
                return true;
            }
            return false;
        }

        if(Math.abs(rowDifference) === cellDifference && pieceAvailableMoves.canHitDiagonal) {

            if(!pieceAvailableMoves.canHitOneSquareOnly) {
                return true;
            } else if(Math.abs(rowDifference) === 1 && cellDifference === 1) {
                return true;
            }
        }
    }
    return false;
}

export default moveValidation;