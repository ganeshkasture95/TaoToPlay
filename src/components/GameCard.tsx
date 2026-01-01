import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Dimensions,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Game, IconLibrary } from '../types';
import { GRID_COLUMNS } from '../utils/constants';

const { width } = Dimensions.get('window');
const cardSize = (width - 48) / GRID_COLUMNS; // 48 = padding + gaps

interface GameCardProps {
  game: Game;
  onPress: () => void;
}

const getIconComponent = (library: IconLibrary, name: string, size: number, color: string) => {
  const iconProps = { name, size, color };
  switch (library) {
    case 'MaterialIcons':
      return <MaterialIcons {...iconProps} />;
    case 'FontAwesome':
      return <FontAwesome {...iconProps} />;
    case 'Ionicons':
      return <Ionicons {...iconProps} />;
    case 'MaterialCommunityIcons':
      return <MaterialCommunityIcons {...iconProps} />;
    default:
      return <MaterialIcons {...iconProps} />;
  }
};

export const GameCard: React.FC<GameCardProps> = ({ game, onPress }) => {
  const scaleAnim = React.useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.95,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      activeOpacity={0.9}
      style={styles.container}>
      <Animated.View
        style={[
          styles.card,
          {
            transform: [{ scale: scaleAnim }],
            width: cardSize,
            height: cardSize,
          },
        ]}>
        <View
          style={[
            styles.gradientContainer,
            {
              width: cardSize - 4,
              height: cardSize - 4,
            },
          ]}>
          <View
            style={[
              StyleSheet.absoluteFill,
              {
                backgroundColor: game.colors[0],
                borderRadius: 16,
              },
            ]}
          />
          <View style={styles.content}>
            <View style={styles.iconContainer}>
              {getIconComponent(game.iconLibrary, game.icon, 40, '#FFFFFF')}
            </View>
            <Text style={styles.name} numberOfLines={2}>
              {game.name}
            </Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>
                {game.type === 'singlePlayer' ? '1P' : '2P'}
              </Text>
            </View>
          </View>
        </View>
      </Animated.View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    margin: 6,
  },
  card: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  gradientContainer: {
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  iconContainer: {
    marginBottom: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  name: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 4,
  },
  badge: {
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    marginTop: 4,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
});
