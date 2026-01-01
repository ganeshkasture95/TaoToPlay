import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { TwoPlayerScore } from '../../../components/ScoreDisplay';
import { Button } from '../../../components/Button';
import { colors } from '../../../styles/themes';

type Choice = 'rock' | 'paper' | 'scissors' | null;

const RockPaperScissors: React.FC = () => {
  const [player1Choice, setPlayer1Choice] = useState<Choice>(null);
  const [player2Choice, setPlayer2Choice] = useState<Choice>(null);
  const [scores, setScores] = useState({ player1: 0, player2: 0 });
  const [roundResult, setRoundResult] = useState<string>('');

  const choices: Choice[] = ['rock', 'paper', 'scissors'];
  const emojis: Record<Choice, string> = {
    rock: '🪨',
    paper: '📄',
    scissors: '✂️',
    null: '?',
  };

  const determineWinner = (p1: Choice, p2: Choice): 1 | 2 | 'draw' | null => {
    if (!p1 || !p2) return null;
    if (p1 === p2) return 'draw';
    if (
      (p1 === 'rock' && p2 === 'scissors') ||
      (p1 === 'paper' && p2 === 'rock') ||
      (p1 === 'scissors' && p2 === 'paper')
    ) {
      return 1;
    }
    return 2;
  };

  const handleChoice = (player: 1 | 2, choice: Choice) => {
    if (player === 1) {
      setPlayer1Choice(choice);
    } else {
      setPlayer2Choice(choice);
    }

    if (player === 1 && player2Choice) {
      const winner = determineWinner(choice, player2Choice);
      if (winner === 1) {
        setScores((s) => ({ ...s, player1: s.player1 + 1 }));
        setRoundResult('Player 1 Wins!');
      } else if (winner === 2) {
        setScores((s) => ({ ...s, player2: s.player2 + 1 }));
        setRoundResult('Player 2 Wins!');
      } else {
        setRoundResult("It's a Draw!");
      }
    } else if (player === 2 && player1Choice) {
      const winner = determineWinner(player1Choice, choice);
      if (winner === 1) {
        setScores((s) => ({ ...s, player1: s.player1 + 1 }));
        setRoundResult('Player 1 Wins!');
      } else if (winner === 2) {
        setScores((s) => ({ ...s, player2: s.player2 + 1 }));
        setRoundResult('Player 2 Wins!');
      } else {
        setRoundResult("It's a Draw!");
      }
    }
  };

  const resetRound = () => {
    setPlayer1Choice(null);
    setPlayer2Choice(null);
    setRoundResult('');
  };

  const resetScores = () => {
    setScores({ player1: 0, player2: 0 });
    resetRound();
  };

  return (
    <View style={styles.container}>
      <TwoPlayerScore player1Score={scores.player1} player2Score={scores.player2} />
      <View style={styles.gameArea}>
        <View style={styles.playerSection}>
          <Text style={styles.playerLabel}>Player 1</Text>
          <View style={styles.choiceDisplay}>
            <Text style={styles.choiceEmoji}>{emojis[player1Choice]}</Text>
          </View>
          <View style={styles.choices}>
            {choices.map((choice) => (
              <TouchableOpacity
                key={choice}
                style={[
                  styles.choiceButton,
                  player1Choice === choice && styles.selectedChoice,
                ]}
                onPress={() => handleChoice(1, choice)}>
                <Text style={styles.choiceButtonEmoji}>{emojis[choice]}</Text>
                <Text style={styles.choiceButtonText}>
                  {choice?.charAt(0).toUpperCase() + choice?.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.vsSection}>
          <Text style={styles.vsText}>VS</Text>
          {roundResult && (
            <Text style={styles.resultText}>{roundResult}</Text>
          )}
        </View>

        <View style={styles.playerSection}>
          <Text style={styles.playerLabel}>Player 2</Text>
          <View style={styles.choiceDisplay}>
            <Text style={styles.choiceEmoji}>{emojis[player2Choice]}</Text>
          </View>
          <View style={styles.choices}>
            {choices.map((choice) => (
              <TouchableOpacity
                key={choice}
                style={[
                  styles.choiceButton,
                  player2Choice === choice && styles.selectedChoice,
                ]}
                onPress={() => handleChoice(2, choice)}>
                <Text style={styles.choiceButtonEmoji}>{emojis[choice]}</Text>
                <Text style={styles.choiceButtonText}>
                  {choice?.charAt(0).toUpperCase() + choice?.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>
      <View style={styles.buttonRow}>
        <Button title="New Round" onPress={resetRound} variant="primary" />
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
    marginVertical: 16,
  },
  playerSection: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playerLabel: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 16,
  },
  choiceDisplay: {
    width: 120,
    height: 120,
    backgroundColor: '#1A1A1A',
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  choiceEmoji: {
    fontSize: 64,
  },
  choices: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  choiceButton: {
    backgroundColor: '#1A1A1A',
    padding: 16,
    borderRadius: 12,
    marginHorizontal: 8,
    alignItems: 'center',
    minWidth: 80,
  },
  selectedChoice: {
    backgroundColor: '#2196F3',
  },
  choiceButtonEmoji: {
    fontSize: 32,
    marginBottom: 4,
  },
  choiceButtonText: {
    fontSize: 12,
    color: colors.text,
    fontWeight: '600',
  },
  vsSection: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  vsText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: colors.textSecondary,
  },
  resultText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.success,
    marginTop: 8,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
});

export default RockPaperScissors;
