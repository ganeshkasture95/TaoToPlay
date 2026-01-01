import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { ScoreDisplay } from '../../../components/ScoreDisplay';
import { Button } from '../../../components/Button';
import { colors } from '../../../styles/themes';
import { shuffleArray } from '../../../utils/gameHelpers';

const { width } = Dimensions.get('window');
const GRID_SIZE = 3;
const CELL_SIZE = (width - 64) / GRID_SIZE;

const SlidingPuzzle: React.FC = () => {
  const [grid, setGrid] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [solved, setSolved] = useState(false);

  const initializeGrid = () => {
    const numbers = Array.from({ length: GRID_SIZE * GRID_SIZE - 1 }, (_, i) => i + 1);
    const shuffled = shuffleArray(numbers);
    shuffled.push(0); // Empty space
    setGrid(shuffled);
    setMoves(0);
    setSolved(false);
  };

  useEffect(() => {
    initializeGrid();
  }, []);

  const getEmptyIndex = () => {
    return grid.indexOf(0);
  };

  const canMove = (index: number): boolean => {
    const emptyIndex = getEmptyIndex();
    const row = Math.floor(index / GRID_SIZE);
    const col = index % GRID_SIZE;
    const emptyRow = Math.floor(emptyIndex / GRID_SIZE);
    const emptyCol = emptyIndex % GRID_SIZE;

    return (
      (Math.abs(row - emptyRow) === 1 && col === emptyCol) ||
      (Math.abs(col - emptyCol) === 1 && row === emptyRow)
    );
  };

  const moveTile = (index: number) => {
    if (!canMove(index) || solved) return;

    const emptyIndex = getEmptyIndex();
    const newGrid = [...grid];
    [newGrid[index], newGrid[emptyIndex]] = [newGrid[emptyIndex], newGrid[index]];
    setGrid(newGrid);
    setMoves((m) => m + 1);

    // Check if solved
    const isSolved = newGrid.every((val, idx) => {
      if (idx === GRID_SIZE * GRID_SIZE - 1) return val === 0;
      return val === idx + 1;
    });
    if (isSolved) {
      setSolved(true);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.stats}>
        <ScoreDisplay label="Moves" value={moves} />
        {solved && <Text style={styles.solvedText}>🎉 Solved!</Text>}
      </View>
      <View style={styles.grid}>
        {grid.map((value, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.cell,
              value === 0 && styles.emptyCell,
              canMove(index) && !solved && styles.movableCell,
            ]}
            onPress={() => moveTile(index)}
            disabled={value === 0 || solved}>
            <Text style={styles.cellText}>{value || ''}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <Button title="Reset" onPress={initializeGrid} variant="primary" />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 16,
  },
  stats: {
    alignItems: 'center',
    marginBottom: 16,
  },
  solvedText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.success,
    marginTop: 8,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    backgroundColor: '#1A1A1A',
    borderRadius: 12,
    padding: 8,
    marginVertical: 16,
  },
  cell: {
    width: CELL_SIZE,
    height: CELL_SIZE,
    margin: 4,
    backgroundColor: '#2196F3',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyCell: {
    backgroundColor: '#1A1A1A',
  },
  movableCell: {
    borderWidth: 2,
    borderColor: '#4CAF50',
  },
  cellText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: colors.text,
  },
});

export default SlidingPuzzle;
