import { GameState, ClanType, Province } from '../models/game.model';

export interface IBotStrategy {
  makeTurn(gameState: GameState, botClan: ClanType): { provinceId: string; tokenIndex: number } | null;
  makeInitialPlacement(gameState: GameState, botClan: ClanType, validProvinces: Province[]): string | null;
}