import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Dimensions,
  StatusBar,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { GameCard } from '../components/GameCard';
import { GAMES } from '../utils/constants';
import { RootStackParamList } from '../navigation/AppNavigator';
import { colors } from '../styles/themes';

const { width } = Dimensions.get('window');
const GRID_COLUMNS = 4;
const cardSize = (width - 48) / GRID_COLUMNS;

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const MainScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();

  const handleGamePress = (game: typeof GAMES[0]) => {
    navigation.navigate(game.component as keyof RootStackParamList);
  };

  const renderGameCard = ({ item }: { item: typeof GAMES[0] }) => {
    return (
      <GameCard
        game={item}
        onPress={() => handleGamePress(item)}
      />
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <View style={styles.header}>
        <Text style={styles.title}>TapToWin</Text>
        <Text style={styles.subtitle}>Choose a game to play</Text>
      </View>
      <FlatList
        data={GAMES}
        renderItem={renderGameCard}
        keyExtractor={(item) => item.id}
        numColumns={GRID_COLUMNS}
        contentContainerStyle={styles.grid}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingTop: 60,
    paddingBottom: 24,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  title: {
    fontSize: 42,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: colors.textSecondary,
  },
  grid: {
    padding: 12,
    paddingBottom: 24,
  },
});

export default MainScreen;
