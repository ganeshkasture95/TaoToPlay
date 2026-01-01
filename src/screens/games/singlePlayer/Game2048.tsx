import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { ScoreDisplay } from '../../../components/ScoreDisplay';
import { Button } from '../../../components/Button';
import { colors } from '../../../styles/themes';

const { width } = Dimensions.get('window');
const GRID_SIZE = 4;
const CELL_SIZE = (width - 64) / GRID_SIZE;

type Cell = number | null;
type Grid = Cell[][];

const Game2048: React.FC = () => {
  const [grid, setGrid] = useState<Grid>([]);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);

  const initializeGrid = (): Grid => {
    const newGrid: Grid = Array(GRID_SIZE)
      .fill(null)
      .map(() => Array(GRID_SIZE).fill(null));
    addRandomTile(newGrid);
    addRandomTile(newGrid);
    return newGrid;
  };

  const addRandomTile = (currentGrid: Grid) => {
    const emptyCells: [number, number][] = [];
    for (let i = 0; i < GRID_SIZE; i++) {
      for (let j = 0; j < GRID_SIZE; j++) {
        if (currentGrid[i][j] === null) {
          emptyCells.push([i, j]);
        }
      }
    }
    if (emptyCells.length > 0) {
      const [row, col] = emptyCells[Math.floor(Math.random() * emptyCells.length)];
      currentGrid[row][col] = Math.random() < 0.9 ? 2 : 4;
    }
  };

  const moveLeft = (currentGrid: Grid): Grid => {
    const newGrid = currentGrid.map((row) => {
      const filtered = row.filter((cell) => cell !== null);
      const merged: Cell[] = [];
      for (let i = 0; i < filtered.length; i++) {
        if (i < filtered.length - 1 && filtered[i] === filtered[i + 1]) {
          merged.push((filtered[i] as number) * 2);
          setScore((s) => s + (filtered[i] as number) * 2);
          i++;
        } else {
          merged.push(filtered[i]);
        }
      }
      while (merged.length < GRID_SIZE) {
        merged.push(null);
      }
      return merged;
    });
    return newGrid;
  };

  const rotateGrid = (currentGrid: Grid): Grid => {
    const rotated: Grid = Array(GRID_SIZE)
      .fill(null)
      .map(() => Array(GRID_SIZE).fill(null));
    for (let i = 0; i < GRID_SIZE; i++) {
      for (let j = 0; j < GRID_SIZE; j++) {
        rotated[j][GRID_SIZE - 1 - i] = currentGrid[i][j];
      }
    }
    return rotated;
  };

  const move = (direction: 'left' | 'right' | 'up' | 'down') => {
    if (gameOver) return;

    setGrid((currentGrid) => {
      let newGrid = currentGrid.map((row) => [...row]);

      if (direction === 'right') {
        newGrid = newGrid.map((row) => row.reverse());
        newGrid = moveLeft(newGrid);
        newGrid = newGrid.map((row) => row.reverse());
      } else if (direction === 'up') {
        newGrid = rotateGrid(newGrid);
        newGrid = moveLeft(newGrid);
        newGrid = rotateGrid(rotateGrid(rotateGrid(newGrid)));
      } else if (direction === 'down') {
        newGrid = rotateGrid(rotateGrid(rotateGrid(newGrid)));
        newGrid = moveLeft(newGrid);
        newGrid = rotateGrid(newGrid);
      } else {
        newGrid = moveLeft(newGrid);
      }

      addRandomTile(newGrid);
      return newGrid;
    });
  };

  useEffect(() => {
    setGrid(initializeGrid());
  }, []);

  const resetGame = () => {
    setGrid(initializeGrid());
    setScore(0);
    setGameOver(false);
  };

  const getCellColor = (value: number | null): string => {
    if (!value) return '#3C3C3C';
    const colors: Record<number, string> = {
      2: '#EEE4DA',
      4: '#EDE0C8',
      8: '#F2B179',
      16: '#F59563',
      32: '#F67C5F',
      64: '#F65E3B',
      128: '#EDCF72',
      256: '#EDCC61',
      512: '#EDC850',
      1024: '#EDC53F',
      2048: '#EDC22E',
    };
    return colors[value] || '#3C3C3C';
  };

  const getTextColor = (value: number | null): string => {
    if (!value) return 'transparent';
    return value <= 4 ? '#776E65' : '#F9F6F2';
  };

  return (
    <View style={styles.container}>
      <ScoreDisplay label="Score" value={score} />
      <View style={styles.grid}>
        {grid.map((row, i) => (
          <View key={i} style={styles.row}>
            {row.map((cell, j) => (
              <View
                key={`${i}-${j}`}
                style={[
                  styles.cell,
                  { backgroundColor: getCellColor(cell) },
                ]}>
                <Text style={[styles.cellText, { color: getTextColor(cell) }]}>
                  {cell || ''}
                </Text>
              </View>
            ))}
          </View>
        ))}
      </View>
      <View style={styles.controls}>
        <View style={styles.directionRow}>
          <TouchableOpacity
            style={styles.directionButton}
            onPress={() => move('up')}>
            <Text style={styles.directionText}>↑</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.directionRow}>
          <TouchableOpacity
            style={styles.directionButton}
            onPress={() => move('left')}>
            <Text style={styles.directionText}>←</Text>
          </TouchableOpacity>
          <View style={styles.directionButton} />
          <TouchableOpacity
            style={styles.directionButton}
            onPress={() => move('right')}>
            <Text style={styles.directionText}>→</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.directionRow}>
          <TouchableOpacity
            style={styles.directionButton}
            onPress={() => move('down')}>
            <Text style={styles.directionText}>↓</Text>
          </TouchableOpacity>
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
  grid: {
    backgroundColor: '#1A1A1A',
    borderRadius: 12,
    padding: 8,
    marginVertical: 16,
  },
  row: {
    flexDirection: 'row',
  },
  cell: {
    width: CELL_SIZE,
    height: CELL_SIZE,
    margin: 4,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cellText: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  controls: {
    alignItems: 'center',
    marginVertical: 16,
  },
  directionRow: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  directionButton: {
    width: 60,
    height: 60,
    backgroundColor: '#1A1A1A',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    margin: 4,
  },
  directionText: {
    fontSize: 24,
    color: colors.text,
  },
});

export default Game2048;
