import { Injectable } from '@angular/core';
import { GameState, ClanType, Province } from '../../models/game.model';
import { IBotStrategy } from '../../models/bot-strategy';
import { BotAdvisor } from './bot-advisor';

@Injectable({
  providedIn: 'root',
})
export class EasyBotService implements IBotStrategy {
  constructor(private advisor: BotAdvisor) {}
  makeTurn(gameState: GameState, botClan: ClanType): { provinceId: string; tokenIndex: number } | null {
    const botPlayer = gameState.players[botClan as Exclude<ClanType, 'Neutral'>];
    if (!botPlayer) return null;

    // Простий бот лише зрідка (20%) використовує скіл клану або розвідку
    if (Math.random() < 0.2) {
      this.advisor.tryUseClanActiveSkill(gameState, botClan, false);
    }

    const moves = this.advisor.buildScoredMoves(gameState, botClan, 'easy');
    if (moves.length === 0) return null;

    // Переважно випадковий вибір серед валідних ходів
    const chosenMove =
      Math.random() < 0.75
        ? moves[Math.floor(Math.random() * moves.length)]
        : [...moves].sort((a, b) => b.score - a.score)[0];

    const targetProv = gameState.provinces[chosenMove.provinceId];
    if (!targetProv) return null;

    if (!targetProv.placedTokens) targetProv.placedTokens = [];
    targetProv.placedTokens.push({
      id: `bot-easy-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      clan: botClan,
      strength: chosenMove.token.strength,
      token: { ...chosenMove.token },
      isFaceUp: false,
    });

    botPlayer.activeHandTokens = botPlayer.activeHandTokens.filter(t => t.id !== chosenMove.token.id);
    return { provinceId: targetProv.id, tokenIndex: targetProv.placedTokens.length - 1 };
  }

  makeInitialPlacement(gameState: GameState, botClan: ClanType, validProvinces: Province[]): string | null {
    if (validProvinces.length === 0) return null;
    // Легкий бот бере рандомну доступну провінцію
    const randomProv = validProvinces[Math.floor(Math.random() * validProvinces.length)];
    return randomProv.id;
  }
}
