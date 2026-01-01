import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { ScoreDisplay } from '../../../components/ScoreDisplay';
import { Button } from '../../../components/Button';
import { colors } from '../../../styles/themes';
import { shuffleArray } from '../../../utils/gameHelpers';

const { width } = Dimensions.get('window');
const GRID_COLUMNS = 4;
const GRID_ROWS = 4;
const CARD_SIZE = (width - 64) / GRID_COLUMNS;

const EMOJIS = ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼'];

type Card = {
  id: number;
  emoji: string;
  isFlipped: boolean;
  isMatched: boolean;
};

const MemoryMatch: React.FC = () => {
  const [cards, setCards] = useState<Card[]>([]);
  const [flippedCards, setFlippedCards] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [matches, setMatches] = useState(0);
  const [gameWon, setGameWon] = useState(false);

  const initializeCards = () => {
    const emojiPairs = [...EMOJIS, ...EMOJIS];
    const shuffled = shuffleArray(emojiPairs);
    const newCards: Card[] = shuffled.map((emoji, index) => ({
      id: index,
      emoji,
      isFlipped: false,
      isMatched: false,
    }));
    setCards(newCards);
    setFlippedCards([]);
    setMoves(0);
    setMatches(0);
    setGameWon(false);
  };

  useEffect(() => {
    initializeCards();
  }, []);

  const handleCardPress = (index: number) => {
    if (
      cards[index].isFlipped ||
      cards[index].isMatched ||
      flippedCards.length === 2 ||
      gameWon
    ) {
      return;
    }

    const newCards = [...cards];
    newCards[index].isFlipped = true;
    setCards(newCards);

    if (flippedCards.length === 0) {
      setFlippedCards([index]);
    } else {
      setFlippedCards([flippedCards[0], index]);
      setMoves((m) => m + 1);

      setTimeout(() => {
        const firstCard = cards[flippedCards[0]];
        const secondCard = cards[index];

        if (firstCard.emoji === secondCard.emoji) {
          newCards[flippedCards[0]].isMatched = true;
          newCards[index].isMatched = true;
          setMatches((m) => m + 1);
          if (matches + 1 === EMOJIS.length) {
            setGameWon(true);
          }
        } else {
          newCards[flippedCards[0]].isFlipped = false;
          newCards[index].isFlipped = false;
        }
        setCards(newCards);
        setFlippedCards([]);
      }, 1000);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.stats}>
        <ScoreDisplay label="Moves" value={moves} />
        <ScoreDisplay label="Matches" value={`${matches}/${EMOJIS.length}`} />
      </View>
      {gameWon && (
        <View style={styles.winOverlay}>
          <Text style={styles.winText}>🎉 You Won! 🎉</Text>
          <Text style={styles.winSubtext}>Moves: {moves}</Text>
        </View>
      )}
      <View style={styles.grid}>
        {cards.map((card, index) => (
          <TouchableOpacity
            key={card.id}
            style={[
              styles.card,
              card.isFlipped || card.isMatched ? styles.cardFlipped : styles.cardBack,
            ]}
            onPress={() => handleCardPress(index)}
            disabled={card.isMatched || flippedCards.length === 2}>
            <Text style={styles.cardEmoji}>
              {card.isFlipped || card.isMatched ? card.emoji : '?'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      <Button title="Reset" onPress={initializeCards} variant="primary" />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 16,
  },
  stats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginVertical: 16,
  },
  card: {
    width: CARD_SIZE,
    height: CARD_SIZE,
    margin: 4,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardBack: {
    backgroundColor: '#1A1A1A',
    borderWidth: 2,
    borderColor: '#333333',
  },
  cardFlipped: {
    backgroundColor: '#2196F3',
  },
  cardEmoji: {
    fontSize: 32,
  },
  winOverlay: {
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
  winText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: colors.success,
    marginBottom: 8,
  },
  winSubtext: {
    fontSize: 20,
    color: colors.text,
  },
});

export default MemoryMatch;
