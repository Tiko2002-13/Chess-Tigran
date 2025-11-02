import styles from './Piece.module.css';

function Piece({ piece }) {
   
   
   return (
      <img 
        src={`/${piece}.png`}
        className={styles.piece}
      />
   )
}

export default Piece;