import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { TwoPlayerScore } from '../../../components/ScoreDisplay';
import { Button } from '../../../components/Button';
import { colors } from '../../../styles/themes';

const { width } = Dimensions.get('window');
const GRID_SIZE = 3;
const CELL_SIZE = (width - 64) / GRID_SIZE;

type Player = 'X' | 'O' | null;
type Board = Player[][];

const TicTacToe: React.FC = () => {
  const [board, setBoard] = useState<Board>(
    Array(GRID_SIZE).fill(null).map(() => Array(GRID_SIZE).fill(null))
  );
  const [currentPlayer, setCurrentPlayer] = useState<1 | 2>(1);
  const [scores, setScores] = useState({ player1: 0, player2: 0 });
  const [winner, setWinner] = useState<1 | 2 | 'draw' | null>(null);

  const checkWinner = (currentBoard: Board): 1 | 2 | 'draw' | null => {
    // Check rows
    for (let i = 0; i < GRID_SIZE; i++) {
      if (
        currentBoard[i][0] &&
        currentBoard[i][0] === currentBoard[i][1] &&
        currentBoard[i][1] === currentBoard[i][2]
      ) {
        return currentBoard[i][0] === 'X' ? 1 : 2;
      }
    }

    // Check columns
    for (let i = 0; i < GRID_SIZE; i++) {
      if (
        currentBoard[0][i] &&
        currentBoard[0][i] === currentBoard[1][i] &&
        currentBoard[1][i] === currentBoard[2][i]
      ) {
        return currentBoard[0][i] === 'X' ? 1 : 2;
      }
    }

    // Check diagonals
    if (
      currentBoard[0][0] &&
      currentBoard[0][0] === currentBoard[1][1] &&
      currentBoard[1][1] === currentBoard[2][2]
    ) {
      return currentBoard[0][0] === 'X' ? 1 : 2;
    }
    if (
      currentBoard[0][2] &&
      currentBoard[0][2] === currentBoard[1][1] &&
      currentBoard[1][1] === currentBoard[2][0]
    ) {
      return currentBoard[0][2] === 'X' ? 1 : 2;
    }

    // Check for draw
    const isFull = currentBoard.every((row) => row.every((cell) => cell !== null));
    if (isFull) return 'draw';

    return null;
  };

  const handleCellPress = (row: number, col: number) => {
    if (board[row][col] || winner) return;

    const newBoard = board.map((r) => [...r]);
    newBoard[row][col] = currentPlayer === 1 ? 'X' : 'O';

    setBoard(newBoard);
    const gameWinner = checkWinner(newBoard);

    if (gameWinner) {
      setWinner(gameWinner);
      if (gameWinner === 1) {
        setScores((s) => ({ ...s, player1: s.player1 + 1 }));
      } else if (gameWinner === 2) {
        setScores((s) => ({ ...s, player2: s.player2 + 1 }));
      }
    } else {
      setCurrentPlayer((p) => (p === 1 ? 2 : 1));
    }
  };

  const resetGame = () => {
    setBoard(Array(GRID_SIZE).fill(null).map(() => Array(GRID_SIZE).fill(null)));
    setCurrentPlayer(1);
    setWinner(null);
  };

  const resetScores = () => {
    setScores({ player1: 0, player2: 0 });
    resetGame();
  };

  return (
    <View style={styles.container}>
      <TwoPlayerScore
        player1Score={scores.player1}
        player2Score={scores.player2}
        currentPlayer={winner ? undefined : currentPlayer}
      />
      {winner && (
        <View style={styles.winnerOverlay}>
          <Text style={styles.winnerText}>
            {winner === 'draw' ? "It's a Draw!" : `Player ${winner} Wins! 🎉`}
          </Text>
        </View>
      )}
      <View style={styles.board}>
        {board.map((row, rowIndex) => (
          <View key={rowIndex} style={styles.row}>
            {row.map((cell, colIndex) => (
              <TouchableOpacity
                key={`${rowIndex}-${colIndex}`}
                style={styles.cell}
                onPress={() => handleCellPress(rowIndex, colIndex)}
                disabled={!!cell || !!winner}>
                <Text style={styles.cellText}>{cell || ''}</Text>
              </TouchableOpacity>
            ))}
          </View>
        ))}
      </View>
      <View style={styles.buttonRow}>
        <Button title="New Game" onPress={resetGame} variant="primary" />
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
  board: {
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
    backgroundColor: '#2A2A2A',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cellText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: colors.text,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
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

export default TicTacToe;
