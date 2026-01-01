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
const BIRD_SIZE = 40;
const PIPE_WIDTH = 60;
const PIPE_GAP = 200;
const GRAVITY = 0.5;
const JUMP_STRENGTH = -8;
const GAME_SPEED = 5;

type Pipe = { x: number; topHeight: number };

const FlappyBird: React.FC = () => {
  const [birdY, setBirdY] = useState(height / 2);
  const [birdVelocity, setBirdVelocity] = useState(0);
  const [pipes, setPipes] = useState<Pipe[]>([]);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isStarted, setIsStarted] = useState(false);
  const gameLoopRef = useRef<NodeJS.Timeout | null>(null);

  const jump = () => {
    if (!isStarted) {
      setIsStarted(true);
    }
    if (gameOver) return;
    setBirdVelocity(JUMP_STRENGTH);
  };

  const generatePipe = (): Pipe => {
    const minHeight = 100;
    const maxHeight = height - PIPE_GAP - minHeight;
    const topHeight = Math.random() * (maxHeight - minHeight) + minHeight;
    return { x: width, topHeight };
  };

  const checkCollision = (): boolean => {
    if (birdY < 0 || birdY + BIRD_SIZE > height) {
      return true;
    }

    const currentPipe = pipes.find((pipe) => pipe.x < width / 2 && pipe.x + PIPE_WIDTH > width / 2 - BIRD_SIZE);
    if (currentPipe) {
      const birdTop = birdY;
      const birdBottom = birdY + BIRD_SIZE;
      const pipeTop = currentPipe.topHeight;
      const pipeBottom = currentPipe.topHeight + PIPE_GAP;

      if (birdTop < pipeTop || birdBottom > pipeBottom) {
        return true;
      }
    }

    return false;
  };

  const gameLoop = () => {
    if (!isStarted || gameOver) return;

    setBirdY((y) => {
      const newY = y + birdVelocity;
      setBirdVelocity((v) => v + GRAVITY);
      return Math.max(0, Math.min(height - BIRD_SIZE, newY));
    });

    setPipes((prevPipes) => {
      const moved = prevPipes
        .map((pipe) => ({ ...pipe, x: pipe.x - GAME_SPEED }))
        .filter((pipe) => pipe.x + PIPE_WIDTH > 0);

      if (moved.length === 0 || moved[moved.length - 1].x < width - 300) {
        moved.push(generatePipe());
      }

      const passedPipe = moved.find(
        (pipe) => pipe.x + PIPE_WIDTH < width / 2 && pipe.x + PIPE_WIDTH + GAME_SPEED >= width / 2
      );
      if (passedPipe) {
        setScore((s) => s + 1);
      }

      return moved;
    });

    if (checkCollision()) {
      setGameOver(true);
    }
  };

  useEffect(() => {
    if (isStarted && !gameOver) {
      gameLoopRef.current = setInterval(gameLoop, 16);
    }
    return () => {
      if (gameLoopRef.current) {
        clearInterval(gameLoopRef.current);
      }
    };
  }, [isStarted, gameOver, birdVelocity]);

  const resetGame = () => {
    setBirdY(height / 2);
    setBirdVelocity(0);
    setPipes([]);
    setScore(0);
    setGameOver(false);
    setIsStarted(false);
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
      {!isStarted && !gameOver && (
        <View style={styles.startOverlay}>
          <Text style={styles.startText}>Tap to Start</Text>
        </View>
      )}
      <TouchableOpacity
        style={styles.gameArea}
        activeOpacity={1}
        onPress={jump}>
        <View style={styles.sky} />
        {pipes.map((pipe, index) => (
          <View key={index}>
            <View
              style={[
                styles.pipe,
                styles.pipeTop,
                {
                  left: pipe.x,
                  height: pipe.topHeight,
                },
              ]}
            />
            <View
              style={[
                styles.pipe,
                styles.pipeBottom,
                {
                  left: pipe.x,
                  top: pipe.topHeight + PIPE_GAP,
                  height: height - pipe.topHeight - PIPE_GAP,
                },
              ]}
            />
          </View>
        ))}
        <View
          style={[
            styles.bird,
            {
              top: birdY,
              left: width / 4,
            },
          ]}>
          <Text style={styles.birdEmoji}>🐦</Text>
        </View>
      </TouchableOpacity>
      <View style={styles.buttonRow}>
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
    position: 'relative',
    marginVertical: 16,
    borderRadius: 12,
    overflow: 'hidden',
  },
  sky: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#87CEEB',
  },
  bird: {
    position: 'absolute',
    width: BIRD_SIZE,
    height: BIRD_SIZE,
    justifyContent: 'center',
    alignItems: 'center',
  },
  birdEmoji: {
    fontSize: 32,
  },
  pipe: {
    position: 'absolute',
    width: PIPE_WIDTH,
    backgroundColor: '#4CAF50',
    borderWidth: 2,
    borderColor: '#2E7D32',
  },
  pipeTop: {
    top: 0,
  },
  pipeBottom: {
    bottom: 0,
  },
  buttonRow: {
    marginTop: 16,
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
  startOverlay: {
    position: 'absolute',
    top: '40%',
    left: '50%',
    transform: [{ translateX: -80 }, { translateY: -20 }],
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    padding: 16,
    borderRadius: 12,
    zIndex: 1000,
  },
  startText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
  },
});

export default FlappyBird;
