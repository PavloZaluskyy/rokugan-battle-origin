import { Injectable } from '@angular/core';
import { GameState, ClanType, Province } from '../../models/game.model';
import { IBotStrategy } from '../../models/bot-strategy';

@Injectable({
  providedIn: 'root',
})
export class MediumBotService implements IBotStrategy {
  makeTurn(gameState: GameState, botClan: ClanType): { provinceId: string; tokenIndex: number } | null {
    // Середній бот намагається атакувати провінції супротивників, які мають слабкий захист
    const targetProvinces = Object.values(gameState.provinces).filter(
      (p: Province) => !p.hasScorchedEarth && !p.hasPeaceToken && p.controllingClan !== botClan
    );

    const targetProv = targetProvinces.length > 0 
      ? targetProvinces[Math.floor(Math.random() * targetProvinces.length)]
      : Object.values(gameState.provinces)[0];

    const botPlayer = gameState.players[botClan as Exclude<ClanType, 'Neutral'>];
    if (!botPlayer || !botPlayer.activeHandTokens) return null;

    // Вибираємо карту з найбільшою силою для атаки
    const combatCards = botPlayer.activeHandTokens.filter((t: any) => ['Army', 'Navy', 'Shinobi'].includes(t.type));
    const selectedCard = combatCards.length > 0 
      ? combatCards.sort((a, b) => b.strength - a.strength)[0] 
      : botPlayer.activeHandTokens[0];

    if (!targetProv.placedTokens) targetProv.placedTokens = [];
    targetProv.placedTokens.push({
      id: `bot-med-${Date.now()}`,
      clan: botClan,
      strength: selectedCard.strength,
      token: { ...selectedCard },
      isFaceUp: false
    });

    botPlayer.activeHandTokens = botPlayer.activeHandTokens.filter((t: any) => t.id !== selectedCard.id);

    return { provinceId: targetProv.id, tokenIndex: targetProv.placedTokens.length - 1 };
  }

  makeInitialPlacement(gameState: GameState, botClan: ClanType, validProvinces: Province[]): string | null {
    if (validProvinces.length === 0) return null;
    // Середній бот намагається вибирати провінції, які ближче до центру або мають вищий базовий захист
    validProvinces.sort((a, b) => b.baseDefense - a.baseDefense);
    return validProvinces[0].id;
  }
}
