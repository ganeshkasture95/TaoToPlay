export type GameType = 'singlePlayer' | 'twoPlayer';
export type IconLibrary = 'MaterialIcons' | 'FontAwesome' | 'Ionicons' | 'MaterialCommunityIcons';

export interface Game {
  id: string;
  name: string;
  type: GameType;
  icon: string; // Icon name from vector icons
  iconLibrary: IconLibrary; // Which icon library to use
  colors: [string, string]; // Gradient colors
  component: string; // Screen name for navigation
}

export interface GameScore {
  player1?: number;
  player2?: number;
  highScore?: number;
}
