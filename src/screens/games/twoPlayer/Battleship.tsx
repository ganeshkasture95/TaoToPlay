import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { TwoPlayerScore } from '../../../components/ScoreDisplay';
import { Button } from '../../../components/Button';
import { colors } from '../../../styles/themes';

const { width } = Dimensions.get('window');
const GRID_SIZE = 5;
const CELL_SIZE = (width - 64) / GRID_SIZE;

type CellState = 'empty' | 'ship' | 'hit' | 'miss';
type Grid = CellState[][];

const Battleship: React.FC = () => {
  const [player1Grid, setPlayer1Grid] = useState<Grid>([]);
  const [player2Grid, setPlayer2Grid] = useState<Grid>([]);
  const [currentPlayer, setCurrentPlayer] = useState<1 | 2>(1);
  const [scores, setScores] = useState({ player1: 0, player2: 0 });
  const [gamePhase, setGamePhase] = useState<'setup' | 'playing' | 'finished'>('setup');
  const [setupPlayer, setSetupPlayer] = useState<1 | 2>(1);
  const [shipsPlaced, setShipsPlaced] = useState({ player1: 0, player2: 0 });
  const [winner, setWinner] = useState<1 | 2 | null>(null);

  const initializeGrid = (): Grid => {
    return Array(GRID_SIZE).fill(null).map(() => Array(GRID_SIZE).fill('empty' as CellState));
  };

  React.useEffect(() => {
    setPlayer1Grid(initializeGrid());
    setPlayer2Grid(initializeGrid());
  }, []);

  const placeShip = (row: number, col: number, player: 1 | 2) => {
    if (gamePhase !== 'setup') return;
    if (player !== setupPlayer) return;

    const grid = player === 1 ? player1Grid : player2Grid;
    const setGrid = player === 1 ? setPlayer1Grid : setPlayer2Grid;
    const shipsCount = player === 1 ? shipsPlaced.player1 : shipsPlaced.player2;

    if (shipsCount >= 3) return; // Limit to 3 ships
    if (grid[row][col] !== 'empty') return;

    const newGrid = grid.map((r) => [...r]);
    newGrid[row][col] = 'ship';
    setGrid(newGrid);
    setShipsPlaced((s) => ({
      ...s,
      [`player${player}` as keyof typeof s]: s[`player${player}` as keyof typeof s] + 1,
    }));

    if (shipsCount + 1 >= 3) {
      if (setupPlayer === 1) {
        setSetupPlayer(2);
      } else {
        setGamePhase('playing');
      }
    }
  };

  const makeMove = (row: number, col: number) => {
    if (gamePhase !== 'playing') return;

    const targetGrid = currentPlayer === 1 ? player2Grid : player1Grid;
    const setTargetGrid = currentPlayer === 1 ? setPlayer2Grid : setPlayer1Grid;

    if (targetGrid[row][col] !== 'empty' && targetGrid[row][col] !== 'ship') return;

    const newGrid = targetGrid.map((r) => [...r]);
    if (newGrid[row][col] === 'ship') {
      newGrid[row][col] = 'hit';
      setTargetGrid(newGrid);
      setScores((s) => ({
        ...s,
        [`player${currentPlayer}` as keyof typeof s]: s[`player${currentPlayer}` as keyof typeof s] + 1,
      }));

      const allShipsHit = newGrid.flat().every((cell) => cell !== 'ship');
      if (allShipsHit) {
        setWinner(currentPlayer);
        setGamePhase('finished');
      }
    } else {
      newGrid[row][col] = 'miss';
      setTargetGrid(newGrid);
      setCurrentPlayer((p) => (p === 1 ? 2 : 1));
    }
  };

  const resetGame = () => {
    setPlayer1Grid(initializeGrid());
    setPlayer2Grid(initializeGrid());
    setCurrentPlayer(1);
    setScores({ player1: 0, player2: 0 });
    setGamePhase('setup');
    setSetupPlayer(1);
    setShipsPlaced({ player1: 0, player2: 0 });
    setWinner(null);
  };

  const renderGrid = (grid: Grid, isOwnGrid: boolean, onCellPress: (row: number, col: number) => void) => {
    return (
      <View style={styles.grid}>
        {grid.map((row, rowIndex) => (
          <View key={rowIndex} style={styles.gridRow}>
            {row.map((cell, colIndex) => (
              <TouchableOpacity
                key={`${rowIndex}-${colIndex}`}
                style={[
                  styles.cell,
                  cell === 'ship' && isOwnGrid && styles.shipCell,
                  cell === 'hit' && styles.hitCell,
                  cell === 'miss' && styles.missCell,
                ]}
                onPress={() => onCellPress(rowIndex, colIndex)}
                disabled={
                  (cell === 'hit' || cell === 'miss') ||
                  (!isOwnGrid && gamePhase === 'setup') ||
                  (isOwnGrid && gamePhase === 'playing') ||
                  gamePhase === 'finished'
                }>
                {cell === 'hit' && <Text style={styles.cellText}>💥</Text>}
                {cell === 'miss' && <Text style={styles.cellText}>❌</Text>}
                {cell === 'ship' && isOwnGrid && <Text style={styles.cellText}>🚢</Text>}
              </TouchableOpacity>
            ))}
          </View>
        ))}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <TwoPlayerScore
        player1Score={scores.player1}
        player2Score={scores.player2}
        currentPlayer={gamePhase === 'playing' ? currentPlayer : undefined}
      />
      {gamePhase === 'setup' && (
        <Text style={styles.phaseText}>
          Player {setupPlayer}: Place your ships ({shipsPlaced[`player${setupPlayer}` as keyof typeof shipsPlaced]}/3)
        </Text>
      )}
      {gamePhase === 'playing' && (
        <Text style={styles.phaseText}>Player {currentPlayer}'s Turn</Text>
      )}
      {winner && (
        <View style={styles.winnerOverlay}>
          <Text style={styles.winnerText}>Player {winner} Wins! 🎉</Text>
        </View>
      )}
      <View style={styles.gridsContainer}>
        <View style={styles.gridSection}>
          <Text style={styles.gridLabel}>Player 1</Text>
          {renderGrid(player1Grid, true, (row, col) => placeShip(row, col, 1))}
        </View>
        <View style={styles.gridSection}>
          <Text style={styles.gridLabel}>Player 2</Text>
          {renderGrid(player2Grid, currentPlayer === 1, (row, col) => {
            if (gamePhase === 'setup') {
              placeShip(row, col, 2);
            } else {
              makeMove(row, col);
            }
          })}
        </View>
      </View>
      <Button title="Reset" onPress={resetGame} variant="primary" />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 16,
  },
  phaseText: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'center',
    marginBottom: 16,
  },
  gridsContainer: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginVertical: 16,
  },
  gridSection: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 8,
  },
  gridLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
  },
  grid: {
    backgroundColor: '#1A1A1A',
    borderRadius: 12,
    padding: 8,
  },
  gridRow: {
    flexDirection: 'row',
  },
  cell: {
    width: CELL_SIZE - 4,
    height: CELL_SIZE - 4,
    margin: 2,
    backgroundColor: '#2A2A2A',
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  shipCell: {
    backgroundColor: '#4CAF50',
  },
  hitCell: {
    backgroundColor: '#F44336',
  },
  missCell: {
    backgroundColor: '#2196F3',
  },
  cellText: {
    fontSize: 16,
  },
  winnerOverlay: {
    backgroundColor: 'rgba(76, 175, 80, 0.2)',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 16,
  },
  winnerText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.success,
  },
});

export default Battleship;
