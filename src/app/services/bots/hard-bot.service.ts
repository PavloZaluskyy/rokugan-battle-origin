import { Injectable } from '@angular/core';
import { GameState, ClanType, Province } from '../../models/game.model';
import { IBotStrategy } from '../../models/bot-strategy';
import { BotAdvisor } from './bot-advisor';

@Injectable({
  providedIn: 'root',
})
export class HardBotService implements IBotStrategy {
  constructor(private advisor: BotAdvisor) {}
  makeTurn(gameState: GameState, botClan: ClanType): { provinceId: string; tokenIndex: number } | null {
    const botPlayer = gameState.players[botClan as Exclude<ClanType, 'Neutral'>];
    if (!botPlayer) return null;

    // 1. Спочатку розвідка / скіл клану, щоб бачити реальну ситуацію на мапі
    this.advisor.tryUseRecon(gameState, botClan);
    this.advisor.tryUseClanActiveSkill(gameState, botClan, true);

    // 2. Карта регіону та Сюгендзя для підсилення позиції / зняття загрози
    this.advisor.tryUseSimpleRegionCard(gameState, botClan, true);
    this.advisor.tryUseShugenja(gameState, botClan, 14);

    const moves = this.advisor.buildScoredMoves(gameState, botClan, 'hard');
    if (moves.length === 0) return null;

    // Важкий бот оцінює також економіку карт: якщо атака вже значно перебиває захист,
    // краще використати меншу силу, зберігши сильну карту для іншої провінції
    moves.sort((a, b) => {
      if (Math.abs(b.score - a.score) < 3 && a.token.type !== 'Blank' && b.token.type !== 'Blank') {
        const aOverkill = Math.max(0, a.expectedAttack - a.expectedDefense);
        const bOverkill = Math.max(0, b.expectedAttack - b.expectedDefense);
        return aOverkill - bOverkill;
      }
      return b.score - a.score;
    });

    const chosenMove = moves[0];
    const targetProv = gameState.provinces[chosenMove.provinceId];
    if (!targetProv) return null;

    if (!targetProv.placedTokens) targetProv.placedTokens = [];
    targetProv.placedTokens.push({
      id: `bot-hard-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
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
    // Важкий бот вибирає провінції з найбільшою кількістю квіток честі (🌸) або столиці
    validProvinces.sort((a, b) => {
      const scoreA = (a.honorFlowers || 0) * 2 + (a.isCapital ? 5 : 0) + a.baseDefense;
      const scoreB = (b.honorFlowers || 0) * 2 + (b.isCapital ? 5 : 0) + b.baseDefense;
      return scoreB - scoreA;
    });
    return validProvinces[0].id;
  }
}
