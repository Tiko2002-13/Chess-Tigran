import { useState, useRef, useEffect } from 'react';
import styles from './Board.module.css';
import Square from './Square';
import Piece from './Piece';
import moveValidation from './moveValidation';
import Moves from './Moves';
import isCheckFunction from './isCheck';
import isMateFunction from './isMate';

const initialBoard = [
    ['black-rook', 'black-knight', 'black-bishop', 'black-queen','black-king', 'black-bishop', 'black-knight', 'black-rook'],
    ['black-pawn', 'black-pawn', 'black-pawn', 'black-pawn', 'black-pawn', 'black-pawn', 'black-pawn', 'black-pawn'],
    [null, null, null,null,null, null,null, null],
    [null, null, null,null,null, null,null, null],
    [null, null, null,null,null, null,null, null],
    [null, null, null,null,null, null,null, null],
    ['white-pawn', 'white-pawn', 'white-pawn', 'white-pawn', 'white-pawn', 'white-pawn', 'white-pawn', 'white-pawn'],
    ['white-rook', 'white-knight', 'white-bishop',  'white-queen','white-king', 'white-bishop', 'white-knight', 'white-rook'],
];

function Board() {
    const [board,setBoard] = useState(initialBoard);
    const [selectedPos, setSelectedPos] = useState(null);
    const [selectedPlayer, setSelectedPlayer] = useState('white');
    const [movesHistory, setMovesHistory] = useState([]);
    const [checkPosition, setCheckPosition] = useState(null);
    const [matePosition, setMatePosition] = useState(null);
    const [hasKingMoved, setHasKingMoved] = useState({white: false, black: false});
    const [hasRookMoved, setHasRookMoved] = useState({
        white: {kingside: false, queenside: false},
        black: {kingside: false, queenside: false}
    });
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const mateDialogRef = useRef(null);

    function handlePieceChange(oldPos,newPos) {
        const [oldRowIndex,oldCellIndex] = oldPos;
        const [newRowIndex,newCellIndex] = newPos;
        
        // Safety checks
        if (!board[oldRowIndex] || !board[oldRowIndex][oldCellIndex]) {
            console.log('No piece at selected position');
            return;
        }
        
        const piece = board[oldRowIndex][oldCellIndex];
        
        // Safety check: ensure piece is a valid string
        if (!piece || typeof piece !== 'string' || !piece.includes('-')) {
            console.log('Invalid piece');
            return;
        }
        
        console.log(piece);
        if(selectedPlayer !== piece.split('-')[0]) {
            console.log('Invalid move');
            return;
        }


        const result = moveValidation(piece, board, oldPos, newPos, hasKingMoved, hasRookMoved);
        
        if(result) {
            const changedBoard = board.map(row => row.slice());
            const movedPiece = changedBoard[oldRowIndex][oldCellIndex];
            const [pieceColor, pieceFigure] = movedPiece.split('-');
            
            let ateFigure = null;
            if(result.isRakirovka && typeof result === 'object') {
                const { color, kingNewPlace, rookNewPlace, rookOldPlace } = result;
                
                
                if(isCheckFunction(board, color)) {
                    console.log('Cannot castle while in check');
                    return;
                }
                
                
                const intermediateCol = oldCellIndex < newCellIndex ? oldCellIndex + 1 : oldCellIndex - 1;
                const testBoard1 = board.map(row => row.slice());
                testBoard1[oldRowIndex][oldCellIndex] = null;
                testBoard1[oldRowIndex][intermediateCol] = `${color}-king`;
                if(isCheckFunction(testBoard1, color)) {
                    console.log('Cannot castle through check');
                    return;
                }
                
        
                const testBoard2 = board.map(row => row.slice());
                testBoard2[oldRowIndex][oldCellIndex] = null;
                testBoard2[kingNewPlace[0]][kingNewPlace[1]] = `${color}-king`;
                if(isCheckFunction(testBoard2, color)) {
                    console.log('Cannot castle into check');
                    return;
                }
                
             
                changedBoard[oldRowIndex][oldCellIndex] = null;
                changedBoard[kingNewPlace[0]][kingNewPlace[1]] = `${color}-king`;
            
                changedBoard[rookOldPlace[0]][rookOldPlace[1]] = null;
                changedBoard[rookNewPlace[0]][rookNewPlace[1]] = `${color}-rook`;
                
           
                setHasKingMoved({...hasKingMoved, [color]: true});
                if(rookOldPlace[1] === 0) {
                    setHasRookMoved({
                        ...hasRookMoved,
                        [color]: {...hasRookMoved[color], queenside: true}
                    });
                } else if(rookOldPlace[1] === 7) {
                    setHasRookMoved({
                        ...hasRookMoved,
                        [color]: {...hasRookMoved[color], kingside: true}
                    });
                }
            } else if(result.isPawn) {
                changedBoard[oldRowIndex][oldCellIndex] = null;
                changedBoard[newRowIndex][newCellIndex] = `${result.isWhite ? 'white' : 'black'}-queen`;
            } else {
                if(changedBoard[newRowIndex][newCellIndex]) {
                    ateFigure = changedBoard[newRowIndex][newCellIndex];
                }
                changedBoard[oldRowIndex][oldCellIndex] = null;
                changedBoard[newRowIndex][newCellIndex] = movedPiece;
                
             
                if(pieceFigure === 'king') {
                    setHasKingMoved({...hasKingMoved, [pieceColor]: true});
                } else if(pieceFigure === 'rook') {
                    if(oldCellIndex === 0) {
                        setHasRookMoved({
                            ...hasRookMoved,
                            [pieceColor]: {...hasRookMoved[pieceColor], queenside: true}
                        });
                    } else if(oldCellIndex === 7) {
                        setHasRookMoved({
                            ...hasRookMoved,
                            [pieceColor]: {...hasRookMoved[pieceColor], kingside: true}
                        });
                    }
                }
            }
            
            setBoard(changedBoard);
            const nextPlayer = selectedPlayer === 'white' ? 'black' : 'white';
            setSelectedPlayer(nextPlayer);
            const winningPlayer = selectedPlayer; // The one who just moved wins if checkmate
            setMovesHistory((prevMoves) => [...prevMoves, {
                piece,
                oldPos, 
                newPos, 
                ateFigure,
                wasPromotion: result.isPawn || false,
                wasCastling: result.isRakirovka || false,
                castlingData: result.isRakirovka ? {
                    rookOldPlace: result.rookOldPlace,
                    rookNewPlace: result.rookNewPlace,
                    color: result.color
                } : null,
                kingMoved: pieceFigure === 'king',
                rookMoved: pieceFigure === 'rook',
                rookFromCol: pieceFigure === 'rook' ? oldCellIndex : null,
                playerBeforeMove: selectedPlayer
            }]);
            
          
            const checkResult = isCheckFunction(changedBoard, nextPlayer);
            if(checkResult) {
               setCheckPosition(checkResult);
               if(isMateFunction(changedBoard, nextPlayer, checkResult[0], checkResult[1])) {
                setMatePosition([checkResult[0], checkResult[1], winningPlayer]);
               } 
            } else {
               setCheckPosition(null);
               setMatePosition(null);
            } 
            
        } else {
            console.log('Invalid move');
        }
        console.log(movesHistory);
    }

    function handleSquareClick(rowIndex, cellIndex) {
      
        if (rowIndex < 0 || rowIndex >= 8 || cellIndex < 0 || cellIndex >= 8) {
            return;
        }
        
        console.log(rowIndex, cellIndex);
        const cell = board[rowIndex] ? board[rowIndex][cellIndex] : null;
        if (!selectedPos) {
            if (cell) setSelectedPos([rowIndex, cellIndex]);
            return;
        }
        const [selRow, selCol] = selectedPos;
        if (selRow === rowIndex && selCol === cellIndex) {
            setSelectedPos(null);
            return;
        }
        handlePieceChange(selectedPos, [rowIndex, cellIndex]);
        setSelectedPos(null);
    }


    function handleUndoMove() {
        if(movesHistory.length === 0) {
            return;
        }
        
        const lastMove = movesHistory[movesHistory.length - 1];
        const updatedBoard = board.map(row => row.slice());
        
        // Restore the moved piece to its original position
        updatedBoard[lastMove.oldPos[0]][lastMove.oldPos[1]] = lastMove.piece;
        
        // If it was castling, restore rook too
        if(lastMove.wasCastling && lastMove.castlingData) {
            const { rookOldPlace, rookNewPlace } = lastMove.castlingData;
            updatedBoard[rookNewPlace[0]][rookNewPlace[1]] = null;
            updatedBoard[rookOldPlace[0]][rookOldPlace[1]] = `${lastMove.castlingData.color}-rook`;
            // Restore rook movement state
            if(rookOldPlace[1] === 0) {
                setHasRookMoved(prev => ({
                    ...prev,
                    [lastMove.castlingData.color]: {...prev[lastMove.castlingData.color], queenside: false}
                }));
            } else if(rookOldPlace[1] === 7) {
                setHasRookMoved(prev => ({
                    ...prev,
                    [lastMove.castlingData.color]: {...prev[lastMove.castlingData.color], kingside: false}
                }));
            }
        } else {
            // Normal move - restore captured piece or set to null
            updatedBoard[lastMove.newPos[0]][lastMove.newPos[1]] = lastMove.ateFigure;
        }
        
        // Restore king/rook movement state
        if(lastMove.kingMoved) {
            const [color] = lastMove.piece.split('-');
            setHasKingMoved(prev => ({...prev, [color]: false}));
        }
        if(lastMove.rookMoved && lastMove.rookFromCol !== null) {
            const [color] = lastMove.piece.split('-');
            if(lastMove.rookFromCol === 0) {
                setHasRookMoved(prev => ({
                    ...prev,
                    [color]: {...prev[color], queenside: false}
                }));
            } else if(lastMove.rookFromCol === 7) {
                setHasRookMoved(prev => ({
                    ...prev,
                    [color]: {...prev[color], kingside: false}
                }));
            }
        }
        
        setBoard(updatedBoard);
        setSelectedPos(null);
        setSelectedPlayer(lastMove.playerBeforeMove || (selectedPlayer === 'white' ? 'black' : 'white'));
        setMovesHistory((prevMoves) => prevMoves.slice(0, -1));
        
        // Recalculate check/mate for the restored position
        const restoredPlayer = lastMove.playerBeforeMove || (selectedPlayer === 'white' ? 'black' : 'white');
        const checkResult = isCheckFunction(updatedBoard, restoredPlayer);
        if(checkResult) {
            setCheckPosition(checkResult);
            if(isMateFunction(updatedBoard, restoredPlayer, checkResult[0], checkResult[1])) {
                setMatePosition([checkResult[0], checkResult[1]]);
            } else {
                setMatePosition(null);
            }
        } else {
            setCheckPosition(null);
            setMatePosition(null);
        }
        
        // Close dialog when undoing (since we're going back, there can't be checkmate)
        if(mateDialogRef.current) {
            mateDialogRef.current.close();
            setIsDialogOpen(false);
        }
    }

    function handleResetBoard() {
        setBoard(initialBoard);
        setSelectedPos(null);
        setSelectedPlayer('white');
        setMovesHistory([]);
        setCheckPosition(null);
        setMatePosition(null);
        setHasKingMoved({white: false, black: false});
        setHasRookMoved({white: {kingside: false, queenside: false}, black: {kingside: false, queenside: false}});
        // Close dialog if open
        if(mateDialogRef.current) {
            mateDialogRef.current.close();
            setIsDialogOpen(false);
        }
    }
    
    // Effect to open dialog when checkmate is detected
    useEffect(() => {
        if(matePosition && mateDialogRef.current) {
            mateDialogRef.current.showModal();
            setIsDialogOpen(true);
        }
    }, [matePosition]);

    return (
        <>
            <div className={styles.board}>
                {board.map((row, rowIndex) =>
                    row.map((cell, cellIndex) => {
                        const isBlack = (rowIndex + cellIndex) % 2 === 0;
                        return (
                            <Square 
                                isMate={matePosition && matePosition[0] === rowIndex && matePosition[1] === cellIndex}
                                isCheck={checkPosition && checkPosition[0] === rowIndex && checkPosition[1] === cellIndex}
                                isSelected={selectedPos && selectedPos[0] === rowIndex && selectedPos[1] === cellIndex && cell && typeof cell === 'string' && cell.includes('-') && selectedPlayer === cell.split('-')[0]}
                                key={`${rowIndex}${cellIndex}`} 
                                isBlack={isBlack}
                                onClick={() => handleSquareClick(rowIndex, cellIndex)}
                            >
                                {cell ? <Piece piece={cell} rowIndex={rowIndex} cellIndex={cellIndex} /> : null }
                            </Square>
                        );
                    })
                )}
            </div>
            <Moves movesHistory={movesHistory} selectedPlayer={selectedPlayer}>
                <button className={styles.undoButton} onClick={handleResetBoard}>Reset Game</button>
                <button className={styles.undoButton} disabled={movesHistory.length === 0} onClick={handleUndoMove}>Undo Move</button>
                <dialog  ref={mateDialogRef} className={isDialogOpen ? `${styles.dialog} ${styles.dialogOpen}` : styles.dialog}>
                    <p>{matePosition && matePosition[2] && (matePosition[2] === 'white' ? 'White' : 'Black')} Wins!</p>
                    <button className={styles.undoButton} onClick={() => {
                        mateDialogRef.current?.close();
                        handleResetBoard();
                    }}>New Game</button>
                    <button className={styles.undoButton} onClick={() => mateDialogRef.current?.close()}>Close</button>
                </dialog>
            </Moves>
            
        </>
    );
}

export default Board;