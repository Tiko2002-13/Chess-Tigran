import styles from './Square.module.css';
function Square({ isSelected, children, isBlack, onClick, isCheck, isMate}) {
    const className = `${styles.cell} ${isBlack ? styles.black : styles.white} ${isSelected ? styles.selected : ''} ${isCheck  ? styles.check : ''} ${isMate ? styles.mate : ''} `;
    return (
        <div className={className} onClick={onClick}>
            {children}
        </div>
    )
}

export default Square;