import styles from './Moves.module.css';
import ReactDOM from 'react-dom';
import {useRef, useState} from 'react';

function Moves({movesHistory, children}) {
    const player1Ref = useRef(null);
    const player2Ref = useRef(null);
    
    const [editedPlayer1, setEditedPlayer1] = useState(false);
    const [editedPlayer2, setEditedPlayer2] = useState(false);


    const rowFields = {
        "7": "1",
        "6": "2",
        "5": "3",
        "4": "4",
        "3": "5",
        "2": "6",
        "1": "7",
        "0": "8"
    }
    const cellFields = {
        "0": "A",
        "1": "B",
        "2": "C",
        "3": "D",
        "4": "E",
        "5": "F",
        "6": "G",
        "7": "H"
    }
    
    const formattedMoves = movesHistory.map(({piece,oldPos, newPos}) => {
        const [color, figure] = piece.split("-");
        const oldRow = oldPos[0];
        const oldCell = oldPos[1];
        const newRow = newPos[0];
        const newCell = newPos[1];
        const oldRowField = rowFields[oldRow];
        const oldCellField = cellFields[oldCell];
        const newRowField = rowFields[newRow];
        const newCellField = cellFields[newCell];
        return `${color === "white" ? player1Ref.current.value : player2Ref.current.value} ${figure} ${oldCellField}${oldRowField} -> ${newCellField}${newRowField}`;
    });
    
    function handleEditPlayer1() {
        if(editedPlayer1) {
            setEditedPlayer1(false);
        } else {
            setEditedPlayer1(true);
        }
        
    }
    function handleEditPlayer2() {
        if(editedPlayer2) {
            setEditedPlayer2(false);
        } else {
            setEditedPlayer2(true);
        }
    }

    function handleSavePlayer1() {
        setEditedPlayer1(false);
    }
    function handleSavePlayer2() {
        setEditedPlayer2(false);
    }

    return (
        ReactDOM.createPortal(
        <>
            <div className={styles.players}>
                <span><input disabled={!editedPlayer1} ref={player1Ref} className={styles.playerInput} type="text" name="player1" id="player1"/> <label htmlFor="player1">Player 1</label> <button className={styles.buttonEdit} onClick={editedPlayer1 ? handleSavePlayer1 : handleEditPlayer1}>{editedPlayer1 ? "Save" : "Edit"}</button></span>
                <span><input disabled={!editedPlayer2} ref={player2Ref} className={styles.playerInput} type="text" name="player2" id="player2"/> <label htmlFor="player2">Player 2</label> <button className={styles.buttonEdit} onClick={editedPlayer2 ? handleSavePlayer2 : handleEditPlayer2}>{editedPlayer2 ? "Save" : "Edit"}</button></span>
               
            </div>
            <div className={styles.moves}>
            {children}
            {formattedMoves.length === 0 ? (
                <div>No moves yet</div>
            ) : (
                
                formattedMoves.map((move, index) => (
                    <div key={index}>
                        {index + 1}. {move}
                    </div>
                ))
            )}
   
        </div>
        
        </>
        ,document.getElementById('moves'))
    );
}

export default Moves;