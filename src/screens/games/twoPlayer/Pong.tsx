import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { TwoPlayerScore } from '../../../components/ScoreDisplay';
import { Button } from '../../../components/Button';
import { colors } from '../../../styles/themes';

const { width, height } = Dimensions.get('window');
const PADDLE_WIDTH = 100;
const PADDLE_HEIGHT = 20;
const BALL_SIZE = 20;
const GAME_SPEED = 16;

type Paddle = { x: number; y: number };
type Ball = { x: number; y: number; dx: number; dy: number };

const Pong: React.FC = () => {
  const [paddle1, setPaddle1] = useState<Paddle>({ x: width / 2 - PADDLE_WIDTH / 2, y: 50 });
  const [paddle2, setPaddle2] = useState<Paddle>({ x: width / 2 - PADDLE_WIDTH / 2, y: height - 150 });
  const [ball, setBall] = useState<Ball>({ x: width / 2, y: height / 2, dx: 3, dy: 3 });
  const [scores, setScores] = useState({ player1: 0, player2: 0 });
  const [isPaused, setIsPaused] = useState(true);
  const gameLoopRef = useRef<NodeJS.Timeout | null>(null);

  const movePaddle = (player: 1 | 2, direction: 'left' | 'right') => {
    const delta = direction === 'left' ? -20 : 20;
    if (player === 1) {
      setPaddle1((p) => ({
        ...p,
        x: Math.max(0, Math.min(width - PADDLE_WIDTH, p.x + delta)),
      }));
    } else {
      setPaddle2((p) => ({
        ...p,
        x: Math.max(0, Math.min(width - PADDLE_WIDTH, p.x + delta)),
      }));
    }
  };

  const gameLoop = () => {
    if (isPaused) return;

    setBall((b) => {
      let newX = b.x + b.dx;
      let newY = b.y + b.dy;
      let newDx = b.dx;
      let newDy = b.dy;

      // Wall collisions
      if (newX <= BALL_SIZE / 2 || newX >= width - BALL_SIZE / 2) {
        newDx = -newDx;
        newX = Math.max(BALL_SIZE / 2, Math.min(width - BALL_SIZE / 2, newX));
      }

      // Paddle collisions
      if (
        newY <= paddle1.y + PADDLE_HEIGHT &&
        newY >= paddle1.y &&
        newX >= paddle1.x &&
        newX <= paddle1.x + PADDLE_WIDTH
      ) {
        newDy = Math.abs(newDy);
        newY = paddle1.y + PADDLE_HEIGHT;
      }

      if (
        newY >= paddle2.y - BALL_SIZE &&
        newY <= paddle2.y &&
        newX >= paddle2.x &&
        newX <= paddle2.x + PADDLE_WIDTH
      ) {
        newDy = -Math.abs(newDy);
        newY = paddle2.y - BALL_SIZE;
      }

      // Score
      if (newY < 0) {
        setScores((s) => ({ ...s, player2: s.player2 + 1 }));
        return { x: width / 2, y: height / 2, dx: 3, dy: 3 };
      }
      if (newY > height - 100) {
        setScores((s) => ({ ...s, player1: s.player1 + 1 }));
        return { x: width / 2, y: height / 2, dx: 3, dy: -3 };
      }

      return { x: newX, y: newY, dx: newDx, dy: newDy };
    });
  };

  useEffect(() => {
    if (!isPaused) {
      gameLoopRef.current = setInterval(gameLoop, GAME_SPEED);
    }
    return () => {
      if (gameLoopRef.current) {
        clearInterval(gameLoopRef.current);
      }
    };
  }, [isPaused, paddle1, paddle2]);

  const resetGame = () => {
    setBall({ x: width / 2, y: height / 2, dx: 3, dy: 3 });
    setPaddle1({ x: width / 2 - PADDLE_WIDTH / 2, y: 50 });
    setPaddle2({ x: width / 2 - PADDLE_WIDTH / 2, y: height - 150 });
    setIsPaused(true);
  };

  const resetScores = () => {
    setScores({ player1: 0, player2: 0 });
    resetGame();
  };

  return (
    <View style={styles.container}>
      <TwoPlayerScore player1Score={scores.player1} player2Score={scores.player2} />
      <View style={styles.gameArea}>
        <View
          style={[
            styles.paddle,
            {
              left: paddle1.x,
              top: paddle1.y,
              backgroundColor: '#F44336',
            },
          ]}
        />
        <View
          style={[
            styles.ball,
            {
              left: ball.x - BALL_SIZE / 2,
              top: ball.y - BALL_SIZE / 2,
            },
          ]}
        />
        <View
          style={[
            styles.paddle,
            {
              left: paddle2.x,
              top: paddle2.y,
              backgroundColor: '#2196F3',
            },
          ]}
        />
      </View>
      <View style={styles.controls}>
        <View style={styles.playerControls}>
          <Text style={styles.playerLabel}>Player 1</Text>
          <View style={styles.controlRow}>
            <TouchableOpacity
              style={styles.controlButton}
              onPress={() => movePaddle(1, 'left')}>
              <Text style={styles.controlText}>←</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.controlButton}
              onPress={() => movePaddle(1, 'right')}>
              <Text style={styles.controlText}>→</Text>
            </TouchableOpacity>
          </View>
        </View>
        <View style={styles.playerControls}>
          <Text style={styles.playerLabel}>Player 2</Text>
          <View style={styles.controlRow}>
            <TouchableOpacity
              style={styles.controlButton}
              onPress={() => movePaddle(2, 'left')}>
              <Text style={styles.controlText}>←</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.controlButton}
              onPress={() => movePaddle(2, 'right')}>
              <Text style={styles.controlText}>→</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
      <View style={styles.buttonRow}>
        <Button
          title={isPaused ? 'Start' : 'Pause'}
          onPress={() => setIsPaused(!isPaused)}
          variant="primary"
        />
        <Button title="Reset" onPress={resetGame} variant="secondary" />
        <Button title="Reset Scores" onPress={resetScores} variant="secondary" />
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
    backgroundColor: '#1A1A1A',
    borderRadius: 12,
    marginVertical: 16,
    position: 'relative',
  },
  paddle: {
    position: 'absolute',
    width: PADDLE_WIDTH,
    height: PADDLE_HEIGHT,
    borderRadius: 4,
  },
  ball: {
    position: 'absolute',
    width: BALL_SIZE,
    height: BALL_SIZE,
    backgroundColor: '#FFFFFF',
    borderRadius: BALL_SIZE / 2,
  },
  controls: {
    marginVertical: 16,
  },
  playerControls: {
    marginBottom: 16,
  },
  playerLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
    textAlign: 'center',
  },
  controlRow: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  controlButton: {
    backgroundColor: '#1A1A1A',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    marginHorizontal: 8,
    minWidth: 80,
    alignItems: 'center',
  },
  controlText: {
    fontSize: 24,
    color: colors.text,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
});

export default Pong;
