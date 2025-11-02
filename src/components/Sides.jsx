import styles from './Sides.module.css';
function Sides({side,type}) {
    const className = `${styles.sides} ${styles[type]}`;
    return (
        <ul className={className}>
            <li>{side[0]}</li>
            <li>{side[1]}</li>
            <li>{side[2]}</li>
            <li>{side[3]}</li>
            <li>{side[4]}</li>
            <li>{side[5]}</li>
            <li>{side[6]}</li>
            <li>{side[7]}</li>
        </ul>
    )
}

export default Sides;