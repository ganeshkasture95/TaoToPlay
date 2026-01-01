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

const { width } = Dimensions.get('window');
const ROAD_WIDTH = width - 32;
const LANE_WIDTH = ROAD_WIDTH / 3;
const CAR_SIZE = 60;
const OBSTACLE_SIZE = 50;
const GAME_SPEED = 50;

type Obstacle = { x: number; y: number; lane: number };

const CarRacingGame: React.FC = () => {
  const [carLane, setCarLane] = useState(1); // 0, 1, or 2
  const [obstacles, setObstacles] = useState<Obstacle[]>([]);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const gameLoopRef = useRef<NodeJS.Timeout | null>(null);

  const moveLeft = () => {
    setCarLane((lane) => Math.max(0, lane - 1));
  };

  const moveRight = () => {
    setCarLane((lane) => Math.min(2, lane + 1));
  };

  const generateObstacle = (): Obstacle => {
    return {
      x: LANE_WIDTH * Math.floor(Math.random() * 3) + (LANE_WIDTH - OBSTACLE_SIZE) / 2,
      y: -OBSTACLE_SIZE,
      lane: Math.floor(Math.random() * 3),
    };
  };

  const checkCollision = (obstacle: Obstacle): boolean => {
    const carX = LANE_WIDTH * carLane + (LANE_WIDTH - CAR_SIZE) / 2;
    const obstacleX = LANE_WIDTH * obstacle.lane + (LANE_WIDTH - OBSTACLE_SIZE) / 2;
    
    return (
      obstacle.lane === carLane &&
      obstacle.y > 400 &&
      obstacle.y < 500
    );
  };

  const gameLoop = () => {
    if (gameOver || isPaused) return;

    setObstacles((prev) => {
      const moved = prev
        .map((obs) => ({ ...obs, y: obs.y + 5 }))
        .filter((obs) => obs.y < 800);

      if (Math.random() < 0.02) {
        moved.push(generateObstacle());
      }

      const collision = moved.find(checkCollision);
      if (collision) {
        setGameOver(true);
        return prev;
      }

      setScore((s) => s + 1);
      return moved;
    });
  };

  useEffect(() => {
    if (!gameOver && !isPaused) {
      gameLoopRef.current = setInterval(gameLoop, GAME_SPEED);
    }
    return () => {
      if (gameLoopRef.current) {
        clearInterval(gameLoopRef.current);
      }
    };
  }, [gameOver, isPaused, carLane]);

  const resetGame = () => {
    setCarLane(1);
    setObstacles([]);
    setScore(0);
    setGameOver(false);
    setIsPaused(false);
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
        <View style={styles.road}>
          {obstacles.map((obs, index) => (
            <View
              key={index}
              style={[
                styles.obstacle,
                {
                  left: LANE_WIDTH * obs.lane + (LANE_WIDTH - OBSTACLE_SIZE) / 2,
                  top: obs.y,
                },
              ]}
            />
          ))}
          <View
            style={[
              styles.car,
              {
                left: LANE_WIDTH * carLane + (LANE_WIDTH - CAR_SIZE) / 2,
              },
            ]}>
            <Text style={styles.carEmoji}>🏎️</Text>
          </View>
        </View>
      </View>
      <View style={styles.controls}>
        <TouchableOpacity style={styles.controlButton} onPress={moveLeft}>
          <Text style={styles.controlText}>← Left</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.controlButton} onPress={moveRight}>
          <Text style={styles.controlText}>Right →</Text>
        </TouchableOpacity>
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
    marginVertical: 16,
  },
  road: {
    width: ROAD_WIDTH,
    height: 600,
    backgroundColor: '#333333',
    borderRadius: 12,
    position: 'relative',
    overflow: 'hidden',
  },
  car: {
    position: 'absolute',
    bottom: 50,
    width: CAR_SIZE,
    height: CAR_SIZE,
    justifyContent: 'center',
    alignItems: 'center',
  },
  carEmoji: {
    fontSize: 40,
  },
  obstacle: {
    position: 'absolute',
    width: OBSTACLE_SIZE,
    height: OBSTACLE_SIZE,
    backgroundColor: '#F44336',
    borderRadius: 8,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginVertical: 16,
  },
  controlButton: {
    backgroundColor: '#1A1A1A',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    minWidth: 120,
    alignItems: 'center',
  },
  controlText: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '600',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  gameOverOverlay: {
    position: 'absolute',
    top: '30%',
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

export default CarRacingGame;
