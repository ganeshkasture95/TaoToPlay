import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import MainScreen from '../screens/MainScreen';
import { GAMES } from '../utils/constants';

// Import all game screens
import SnakeGame from '../screens/games/singlePlayer/SnakeGame';
import CarRacingGame from '../screens/games/singlePlayer/CarRacingGame';
import Game2048 from '../screens/games/singlePlayer/Game2048';
import MemoryMatch from '../screens/games/singlePlayer/MemoryMatch';
import FlappyBird from '../screens/games/singlePlayer/FlappyBird';
import SlidingPuzzle from '../screens/games/singlePlayer/SlidingPuzzle';
import TicTacToe from '../screens/games/twoPlayer/TicTacToe';
import ConnectFour from '../screens/games/twoPlayer/ConnectFour';
import Pong from '../screens/games/twoPlayer/Pong';
import RockPaperScissors from '../screens/games/twoPlayer/RockPaperScissors';
import DotsAndBoxes from '../screens/games/twoPlayer/DotsAndBoxes';
import Battleship from '../screens/games/twoPlayer/Battleship';

export type RootStackParamList = {
  Main: undefined;
  SnakeGame: undefined;
  CarRacingGame: undefined;
  Game2048: undefined;
  MemoryMatch: undefined;
  FlappyBird: undefined;
  SlidingPuzzle: undefined;
  TicTacToe: undefined;
  ConnectFour: undefined;
  Pong: undefined;
  RockPaperScissors: undefined;
  DotsAndBoxes: undefined;
  Battleship: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const gameScreenMap: Record<string, React.ComponentType<any>> = {
  SnakeGame,
  CarRacingGame,
  Game2048,
  MemoryMatch,
  FlappyBird,
  SlidingPuzzle,
  TicTacToe,
  ConnectFour,
  Pong,
  RockPaperScissors,
  DotsAndBoxes,
  Battleship,
};

const AppNavigator: React.FC = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Main"
        screenOptions={{
          headerStyle: {
            backgroundColor: '#000000',
          },
          headerTintColor: '#FFFFFF',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
          contentStyle: {
            backgroundColor: '#000000',
          },
        }}>
        <Stack.Screen
          name="Main"
          component={MainScreen}
          options={{ title: 'TapToWin' }}
        />
        {GAMES.map((game) => {
          const ScreenComponent = gameScreenMap[game.component];
          if (!ScreenComponent) return null;
          return (
            <Stack.Screen
              key={game.id}
              name={game.component as keyof RootStackParamList}
              component={ScreenComponent}
              options={{ title: game.name }}
            />
          );
        })}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
