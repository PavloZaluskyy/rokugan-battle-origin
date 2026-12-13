import { Injectable } from '@angular/core';
import { GameState, ClanType, Province } from '../../models/game.model';
import { IBotStrategy } from '../../models/bot-strategy';
import { BotAdvisor } from './bot-advisor';

@Injectable({
  providedIn: 'root',
})
export class MediumBotService implements IBotStrategy {
  constructor(private advisor: BotAdvisor) {}
  makeTurn(gameState: GameState, botClan: ClanType): { provinceId: string; tokenIndex: number } | null {
    const botPlayer = gameState.players[botClan as Exclude<ClanType, 'Neutral'>];
    if (!botPlayer) return null;

    // 1. Помірне використання розвідки / скілу / карти регіону / сюгендзя
    if (Math.random() < 0.45) {
      this.advisor.tryUseRecon(gameState, botClan);
    }
    if (Math.random() < 0.45) {
      this.advisor.tryUseClanActiveSkill(gameState, botClan, true);
    }
    if (Math.random() < 0.35) {
      this.advisor.tryUseSimpleRegionCard(gameState, botClan, false);
    }
    if (Math.random() < 0.35) {
      this.advisor.tryUseShugenja(gameState, botClan, 16);
    }

    const moves = this.advisor.buildScoredMoves(gameState, botClan, 'medium');
    if (moves.length === 0) return null;

    // Сортуємо за оцінкою та беремо одну з топ-2 опцій, щоб гра не була одноманітною
    moves.sort((a, b) => b.score - a.score);
    const chosenMove = moves.length > 1 && Math.random() < 0.25 ? moves[1] : moves[0];

    const targetProv = gameState.provinces[chosenMove.provinceId];
    if (!targetProv) return null;

    if (!targetProv.placedTokens) targetProv.placedTokens = [];
    targetProv.placedTokens.push({
      id: `bot-med-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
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
    // Середній бот намагається вибирати провінції, які ближче до центру або мають вищий базовий захист
    validProvinces.sort((a, b) => b.baseDefense - a.baseDefense);
    return validProvinces[0].id;
  }
}
