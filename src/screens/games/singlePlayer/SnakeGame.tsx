import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Animated,
} from 'react-native';
import { ScoreDisplay } from '../../../components/ScoreDisplay';
import { Button } from '../../../components/Button';
import { colors } from '../../../styles/themes';

const { width, height } = Dimensions.get('window');
const GRID_SIZE = 20;
const CELL_SIZE = Math.floor((width - 48) / GRID_SIZE);
const INITIAL_SNAKE = [{ x: 10, y: 10 }];
const INITIAL_DIRECTION = { x: 1, y: 0 };
const GAME_SPEED = 150;

type Position = { x: number; y: number };

const SnakeGame: React.FC = () => {
  const [snake, setSnake] = useState<Position[]>(INITIAL_SNAKE);
  const [food, setFood] = useState<Position>({ x: 15, y: 15 });
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const gameLoopRef = useRef<NodeJS.Timeout | null>(null);

  const generateFood = (): Position => {
    return {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
  };

  const checkCollision = (head: Position, body: Position[]): boolean => {
    if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
      return true;
    }
    return body.some((segment) => segment.x === head.x && segment.y === head.y);
  };

  const moveSnake = () => {
    if (gameOver || isPaused) return;

    setSnake((prevSnake) => {
      const newHead = {
        x: prevSnake[0].x + direction.x,
        y: prevSnake[0].y + direction.y,
      };

      if (checkCollision(newHead, prevSnake)) {
        setGameOver(true);
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      if (newHead.x === food.x && newHead.y === food.y) {
        setScore((s) => s + 10);
        setFood(generateFood());
      } else {
        newSnake.pop();
      }

      return newSnake;
    });
  };

  useEffect(() => {
    if (!gameOver && !isPaused) {
      gameLoopRef.current = setInterval(moveSnake, GAME_SPEED);
    }
    return () => {
      if (gameLoopRef.current) {
        clearInterval(gameLoopRef.current);
      }
    };
  }, [direction, gameOver, isPaused]);

  const handleDirection = (newDirection: Position) => {
    if (
      (newDirection.x === -direction.x && direction.x !== 0) ||
      (newDirection.y === -direction.y && direction.y !== 0)
    ) {
      return;
    }
    setDirection(newDirection);
  };

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setFood(generateFood());
    setDirection(INITIAL_DIRECTION);
    setScore(0);
    setGameOver(false);
    setIsPaused(false);
  };

  const renderCell = (x: number, y: number) => {
    const isSnake = snake.some((s) => s.x === x && s.y === y);
    const isHead = snake[0].x === x && snake[0].y === y;
    const isFood = food.x === x && food.y === y;

    return (
      <View
        key={`${x}-${y}`}
        style={[
          styles.cell,
          isSnake && styles.snakeCell,
          isHead && styles.headCell,
          isFood && styles.foodCell,
        ]}
      />
    );
  };

  return (
    <View style={styles.container}>
      <ScoreDisplay label="Score" value={score} />
      {gameOver && (
        <View style={styles.gameOverOverlay}>
          <Text style={styles.gameOverText}>Game Over!</Text>
          <Text style={styles.finalScore}>Final Score: {score}</Text>
        </View>
      )}
      <View style={styles.gameArea}>
        {Array.from({ length: GRID_SIZE }).map((_, y) => (
          <View key={y} style={styles.row}>
            {Array.from({ length: GRID_SIZE }).map((_, x) =>
              renderCell(x, y)
            )}
          </View>
        ))}
      </View>
      <View style={styles.controls}>
        <View style={styles.directionRow}>
          <TouchableOpacity
            style={styles.directionButton}
            onPress={() => handleDirection({ x: 0, y: -1 })}>
            <Text style={styles.directionText}>↑</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.directionRow}>
          <TouchableOpacity
            style={styles.directionButton}
            onPress={() => handleDirection({ x: -1, y: 0 })}>
            <Text style={styles.directionText}>←</Text>
          </TouchableOpacity>
          <View style={styles.directionButton} />
          <TouchableOpacity
            style={styles.directionButton}
            onPress={() => handleDirection({ x: 1, y: 0 })}>
            <Text style={styles.directionText}>→</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.directionRow}>
          <TouchableOpacity
            style={styles.directionButton}
            onPress={() => handleDirection({ x: 0, y: 1 })}>
            <Text style={styles.directionText}>↓</Text>
          </TouchableOpacity>
        </View>
      </View>
      <View style={styles.buttonRow}>
        <Button
          title={isPaused ? 'Resume' : 'Pause'}
          onPress={() => setIsPaused(!isPaused)}
          variant="secondary"
        />
        <Button title="Reset" onPress={resetGame} variant="primary" />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 16,
  },
  gameArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
    backgroundColor: '#2A2A2A',
    margin: 1,
  },
  snakeCell: {
    backgroundColor: '#4CAF50',
  },
  headCell: {
    backgroundColor: '#66BB6A',
  },
  foodCell: {
    backgroundColor: '#F44336',
    borderRadius: CELL_SIZE / 2,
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
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 16,
  },
  gameOverOverlay: {
    position: 'absolute',
    top: '40%',
    left: '50%',
    transform: [{ translateX: -100 }, { translateY: -50 }],
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    padding: 24,
    borderRadius: 12,
    alignItems: 'center',
    zIndex: 1000,
  },
  gameOverText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: colors.error,
    marginBottom: 8,
  },
  finalScore: {
    fontSize: 20,
    color: colors.text,
  },
});

export default SnakeGame;
