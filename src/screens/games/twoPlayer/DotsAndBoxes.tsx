import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { TwoPlayerScore } from '../../../components/ScoreDisplay';
import { Button } from '../../../components/Button';
import { colors } from '../../../styles/themes';

const { width } = Dimensions.get('window');
const GRID_SIZE = 3;
const CELL_SIZE = (width - 64) / (GRID_SIZE + 1);

type Edge = {
  id: string;
  row: number;
  col: number;
  orientation: 'horizontal' | 'vertical';
  owner: 1 | 2 | null;
};

const DotsAndBoxes: React.FC = () => {
  const [edges, setEdges] = useState<Edge[]>([]);
  const [currentPlayer, setCurrentPlayer] = useState<1 | 2>(1);
  const [scores, setScores] = useState({ player1: 0, player2: 0 });
  const [gameOver, setGameOver] = useState(false);

  const initializeEdges = () => {
    const newEdges: Edge[] = [];
    for (let row = 0; row <= GRID_SIZE; row++) {
      for (let col = 0; col < GRID_SIZE; col++) {
        newEdges.push({
          id: `h-${row}-${col}`,
          row,
          col,
          orientation: 'horizontal',
          owner: null,
        });
      }
    }
    for (let row = 0; row < GRID_SIZE; row++) {
      for (let col = 0; col <= GRID_SIZE; col++) {
        newEdges.push({
          id: `v-${row}-${col}`,
          row,
          col,
          orientation: 'vertical',
          owner: null,
        });
      }
    }
    setEdges(newEdges);
    setCurrentPlayer(1);
    setScores({ player1: 0, player2: 0 });
    setGameOver(false);
  };

  React.useEffect(() => {
    initializeEdges();
  }, []);

  const checkBoxComplete = (row: number, col: number): boolean => {
    const top = edges.find((e) => e.row === row && e.col === col && e.orientation === 'horizontal');
    const bottom = edges.find((e) => e.row === row + 1 && e.col === col && e.orientation === 'horizontal');
    const left = edges.find((e) => e.row === row && e.col === col && e.orientation === 'vertical');
    const right = edges.find((e) => e.row === row && e.col === col + 1 && e.orientation === 'vertical');
    return !!(top?.owner && bottom?.owner && left?.owner && right?.owner);
  };

  const handleEdgePress = (edgeId: string) => {
    if (gameOver) return;
    const edge = edges.find((e) => e.id === edgeId);
    if (!edge || edge.owner) return;

    const newEdges = edges.map((e) =>
      e.id === edgeId ? { ...e, owner: currentPlayer } : e
    );
    setEdges(newEdges);

    let boxCompleted = false;
    if (edge.orientation === 'horizontal') {
      if (edge.row > 0) {
        if (checkBoxComplete(edge.row - 1, edge.col)) {
          boxCompleted = true;
        }
      }
      if (edge.row < GRID_SIZE) {
        if (checkBoxComplete(edge.row, edge.col)) {
          boxCompleted = true;
        }
      }
    } else {
      if (edge.col > 0) {
        if (checkBoxComplete(edge.row, edge.col - 1)) {
          boxCompleted = true;
        }
      }
      if (edge.col < GRID_SIZE) {
        if (checkBoxComplete(edge.row, edge.col)) {
          boxCompleted = true;
        }
      }
    }

    if (boxCompleted) {
      setScores((s) => ({
        ...s,
        [`player${currentPlayer}` as keyof typeof s]: s[`player${currentPlayer}` as keyof typeof s] + 1,
      }));
    } else {
      setCurrentPlayer((p) => (p === 1 ? 2 : 1));
    }

    const allEdgesClaimed = newEdges.every((e) => e.owner !== null);
    if (allEdgesClaimed) {
      setGameOver(true);
    }
  };

  const renderDot = (row: number, col: number) => (
    <View
      key={`dot-${row}-${col}`}
      style={[
        styles.dot,
        {
          left: col * CELL_SIZE,
          top: row * CELL_SIZE,
        },
      ]}
    />
  );

  const renderEdge = (edge: Edge) => {
    const isHorizontal = edge.orientation === 'horizontal';
    const isClaimed = edge.owner !== null;

    return (
      <TouchableOpacity
        key={edge.id}
        style={[
          styles.edge,
          isHorizontal ? styles.horizontalEdge : styles.verticalEdge,
          {
            left: isHorizontal
              ? edge.col * CELL_SIZE
              : edge.col * CELL_SIZE - 2,
            top: isHorizontal
              ? edge.row * CELL_SIZE - 2
              : edge.row * CELL_SIZE,
            backgroundColor: isClaimed
              ? edge.owner === 1
                ? '#F44336'
                : '#2196F3'
              : '#2A2A2A',
          },
        ]}
        onPress={() => handleEdgePress(edge.id)}
        disabled={isClaimed || gameOver}
      />
    );
  };

  return (
    <View style={styles.container}>
      <TwoPlayerScore
        player1Score={scores.player1}
        player2Score={scores.player2}
        currentPlayer={gameOver ? undefined : currentPlayer}
      />
      {gameOver && (
        <View style={styles.winnerOverlay}>
          <Text style={styles.winnerText}>
            {scores.player1 > scores.player2
              ? 'Player 1 Wins! 🎉'
              : scores.player2 > scores.player1
              ? 'Player 2 Wins! 🎉'
              : "It's a Draw!"}
          </Text>
        </View>
      )}
      <View style={styles.gameArea}>
        <View style={styles.grid}>
          {Array.from({ length: GRID_SIZE + 1 }).map((_, row) =>
            Array.from({ length: GRID_SIZE + 1 }).map((_, col) =>
              renderDot(row, col)
            )
          )}
          {edges.map(renderEdge)}
        </View>
      </View>
      <View style={styles.buttonRow}>
        <Button title="Reset" onPress={initializeEdges} variant="primary" />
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
  grid: {
    position: 'relative',
    width: (GRID_SIZE + 1) * CELL_SIZE,
    height: (GRID_SIZE + 1) * CELL_SIZE,
  },
  dot: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.text,
  },
  edge: {
    position: 'absolute',
  },
  horizontalEdge: {
    width: CELL_SIZE,
    height: 4,
  },
  verticalEdge: {
    width: 4,
    height: CELL_SIZE,
  },
  buttonRow: {
    marginTop: 16,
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

export default DotsAndBoxes;
