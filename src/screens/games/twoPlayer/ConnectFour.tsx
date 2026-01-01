import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { TwoPlayerScore } from '../../../components/ScoreDisplay';
import { Button } from '../../../components/Button';
import { colors } from '../../../styles/themes';

const { width } = Dimensions.get('window');
const COLS = 7;
const ROWS = 6;
const CELL_SIZE = (width - 64) / COLS;

type Player = 1 | 2 | null;
type Board = Player[][];

const ConnectFour: React.FC = () => {
  const [board, setBoard] = useState<Board>(
    Array(ROWS).fill(null).map(() => Array(COLS).fill(null))
  );
  const [currentPlayer, setCurrentPlayer] = useState<1 | 2>(1);
  const [scores, setScores] = useState({ player1: 0, player2: 0 });
  const [winner, setWinner] = useState<1 | 2 | null>(null);

  const checkWinner = (currentBoard: Board, row: number, col: number): boolean => {
    const player = currentBoard[row][col];
    if (!player) return false;

    // Check horizontal
    let count = 1;
    for (let c = col - 1; c >= 0 && currentBoard[row][c] === player; c--) count++;
    for (let c = col + 1; c < COLS && currentBoard[row][c] === player; c++) count++;
    if (count >= 4) return true;

    // Check vertical
    count = 1;
    for (let r = row - 1; r >= 0 && currentBoard[r][col] === player; r--) count++;
    for (let r = row + 1; r < ROWS && currentBoard[r][col] === player; r++) count++;
    if (count >= 4) return true;

    // Check diagonal \
    count = 1;
    for (let r = row - 1, c = col - 1; r >= 0 && c >= 0 && currentBoard[r][c] === player; r--, c--) count++;
    for (let r = row + 1, c = col + 1; r < ROWS && c < COLS && currentBoard[r][c] === player; r++, c++) count++;
    if (count >= 4) return true;

    // Check diagonal /
    count = 1;
    for (let r = row - 1, c = col + 1; r >= 0 && c < COLS && currentBoard[r][c] === player; r--, c++) count++;
    for (let r = row + 1, c = col - 1; r < ROWS && c >= 0 && currentBoard[r][c] === player; r++, c--) count++;
    if (count >= 4) return true;

    return false;
  };

  const dropPiece = (col: number) => {
    if (winner) return;

    const newBoard = board.map((row) => [...row]);
    for (let row = ROWS - 1; row >= 0; row--) {
      if (!newBoard[row][col]) {
        newBoard[row][col] = currentPlayer;
        setBoard(newBoard);

        if (checkWinner(newBoard, row, col)) {
          setWinner(currentPlayer);
          setScores((s) => ({
            ...s,
            [`player${currentPlayer}` as keyof typeof s]: s[`player${currentPlayer}` as keyof typeof s] + 1,
          }));
        } else {
          setCurrentPlayer((p) => (p === 1 ? 2 : 1));
        }
        break;
      }
    }
  };

  const resetGame = () => {
    setBoard(Array(ROWS).fill(null).map(() => Array(COLS).fill(null)));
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
          <Text style={styles.winnerText}>Player {winner} Wins! 🎉</Text>
        </View>
      )}
      <View style={styles.board}>
        <View style={styles.columns}>
          {Array.from({ length: COLS }).map((_, col) => (
            <TouchableOpacity
              key={col}
              style={styles.columnButton}
              onPress={() => dropPiece(col)}
              disabled={!!winner}>
              <Text style={styles.columnText}>↓</Text>
            </TouchableOpacity>
          ))}
        </View>
        {board.map((row, rowIndex) => (
          <View key={rowIndex} style={styles.row}>
            {row.map((cell, colIndex) => (
              <View
                key={`${rowIndex}-${colIndex}`}
                style={[
                  styles.cell,
                  cell === 1 && styles.player1Cell,
                  cell === 2 && styles.player2Cell,
                ]}>
                {cell && (
                  <View
                    style={[
                      styles.piece,
                      cell === 1 && { backgroundColor: '#F44336' },
                      cell === 2 && { backgroundColor: '#FFC107' },
                    ]}
                  />
                )}
              </View>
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
  columns: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  columnButton: {
    flex: 1,
    alignItems: 'center',
    padding: 8,
  },
  columnText: {
    fontSize: 24,
    color: colors.text,
  },
  row: {
    flexDirection: 'row',
  },
  cell: {
    width: CELL_SIZE,
    height: CELL_SIZE,
    margin: 2,
    backgroundColor: '#2A2A2A',
    borderRadius: CELL_SIZE / 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  piece: {
    width: CELL_SIZE - 8,
    height: CELL_SIZE - 8,
    borderRadius: (CELL_SIZE - 8) / 2,
  },
  player1Cell: {
    backgroundColor: '#F44336',
  },
  player2Cell: {
    backgroundColor: '#FFC107',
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

export default ConnectFour;
