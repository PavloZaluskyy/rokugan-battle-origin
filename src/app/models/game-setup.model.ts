import { ClanType } from "./game.model";

export type BotDifficulty = 'Easy' | 'Medium' | 'Hard';
export type GameMode = 'honor' | 'territory';

export interface SetupPlayerSlot {
  id: string;
  isHuman: boolean;
  name: string;
  clan: ClanType;
  difficulty?: BotDifficulty;
}

export interface GameSettings {
  players: SetupPlayerSlot[];
  gameMode: GameMode;
  mapName: string;
  startingControlTokens: number;
}