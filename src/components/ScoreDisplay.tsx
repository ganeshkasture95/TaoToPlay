import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface ScoreDisplayProps {
  label: string;
  value: number | string;
  variant?: 'default' | 'highlight';
}

export const ScoreDisplay: React.FC<ScoreDisplayProps> = ({
  label,
  value,
  variant = 'default',
}) => {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <Text
        style={[
          styles.value,
          variant === 'highlight' && styles.highlight,
        ]}>
        {value}
      </Text>
    </View>
  );
};

interface TwoPlayerScoreProps {
  player1Score: number;
  player2Score: number;
  currentPlayer?: 1 | 2;
  player1Name?: string;
  player2Name?: string;
}

export const TwoPlayerScore: React.FC<TwoPlayerScoreProps> = ({
  player1Score,
  player2Score,
  currentPlayer,
  player1Name = 'Player 1',
  player2Name = 'Player 2',
}) => {
  return (
    <View style={styles.twoPlayerContainer}>
      <View
        style={[
          styles.playerScore,
          currentPlayer === 1 && styles.activePlayer,
        ]}>
        <Text style={styles.playerName}>{player1Name}</Text>
        <Text style={styles.playerValue}>{player1Score}</Text>
      </View>
      <View style={styles.vsContainer}>
        <Text style={styles.vsText}>VS</Text>
      </View>
      <View
        style={[
          styles.playerScore,
          currentPlayer === 2 && styles.activePlayer,
        ]}>
        <Text style={styles.playerName}>{player2Name}</Text>
        <Text style={styles.playerValue}>{player2Score}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  label: {
    fontSize: 14,
    color: '#CCCCCC',
    marginBottom: 4,
  },
  value: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  highlight: {
    color: '#4CAF50',
  },
  twoPlayerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: 16,
    paddingHorizontal: 24,
    backgroundColor: '#1A1A1A',
    borderRadius: 12,
    marginVertical: 8,
  },
  playerScore: {
    alignItems: 'center',
    flex: 1,
    padding: 12,
    borderRadius: 8,
  },
  activePlayer: {
    backgroundColor: '#2196F3',
  },
  playerName: {
    fontSize: 14,
    color: '#CCCCCC',
    marginBottom: 4,
  },
  playerValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  vsContainer: {
    paddingHorizontal: 16,
  },
  vsText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#666666',
  },
});
