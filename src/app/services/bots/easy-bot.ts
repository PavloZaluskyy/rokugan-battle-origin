import { Injectable } from '@angular/core';
import { GameState, ClanType, Province } from '../../models/game.model';
import { IBotStrategy } from '../../models/bot-strategy';


@Injectable({
  providedIn: 'root',
})
export class EasyBotService implements IBotStrategy {
  
  makeTurn(gameState: GameState, botClan: ClanType): { provinceId: string; tokenIndex: number } | null {
    // Шукаємо випадкову доступну провінцію без випаленої землі та миру
    const availableProvinces = Object.values(gameState.provinces).filter(
      (p: Province) => !p.hasScorchedEarth && !p.hasPeaceToken
    );

    if (availableProvinces.length === 0) return null;

    // Вибираємо рандомну провінцію
    const targetProv = availableProvinces[Math.floor(Math.random() * availableProvinces.length)];
    
    // Беремо першу ліпшу бойову карту з руки бота
    const botPlayer = gameState.players[botClan as Exclude<ClanType, 'Neutral'>];
    if (!botPlayer || !botPlayer.activeHandTokens || botPlayer.activeHandTokens.length === 0) return null;

    const validCards = botPlayer.activeHandTokens.filter((t: any) => t.type !== 'Blank');
    if (validCards.length === 0) return null;

    const selectedCard = validCards[0];

    // Розміщуємо жетон на провінцію
    if (!targetProv.placedTokens) targetProv.placedTokens = [];
    targetProv.placedTokens.push({
      id: `bot-easy-${Date.now()}`,
      clan: botClan,
      strength: selectedCard.strength,
      token: { ...selectedCard },
      isFaceUp: false
    });

    // Видаляємо карту з руки бота
    botPlayer.activeHandTokens = botPlayer.activeHandTokens.filter((t: any) => t.id !== selectedCard.id);

    return { provinceId: targetProv.id, tokenIndex: targetProv.placedTokens.length - 1 };
  }

  makeInitialPlacement(gameState: GameState, botClan: ClanType, validProvinces: Province[]): string | null {
    if (validProvinces.length === 0) return null;
    // Легкий бот бере рандомну доступну провінцію
    const randomProv = validProvinces[Math.floor(Math.random() * validProvinces.length)];
    return randomProv.id;
  }
}
