import Board from './components/Board'
import Sides from './components/Sides'
import styles from './App.module.css'

function App() {
  const className = `${styles.app}`;

  return (
    <div className={className}>
      <Sides side={['8','7','6','5','4','3','2','1']} type='vertical' />
      <div className={styles.boardContainer}>
        <Sides side={['A','B','C','D','E','F','G','H']} type='horizontal' />
        <Board />
      </div>
      <Sides side={['8','7','6','5','4','3','2','1']} type='vertical' />
    </div>
  )
}

export default App;
