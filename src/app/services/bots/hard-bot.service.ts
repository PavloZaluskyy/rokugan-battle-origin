import { Injectable } from '@angular/core';
import { GameState, ClanType, Province } from '../../models/game.model';
import { IBotStrategy } from '../../models/bot-strategy';

@Injectable({
  providedIn: 'root',
})
export class HardBotService implements IBotStrategy {

  makeTurn(gameState: GameState, botClan: ClanType): { provinceId: string; tokenIndex: number } | null {
    // Важкий бот шукає провінції з найбільшою кількістю квіток честі (🌸) або столиці
    const provincesList = Object.values(gameState.provinces) as Province[];
    
    provincesList.sort((a, b) => {
      const scoreA = (a.honorFlowers || 0) * 2 + (a.isCapital ? 3 : 0);
      const scoreB = (b.honorFlowers || 0) * 2 + (b.isCapital ? 3 : 0);
      return scoreB - scoreA; // Пріоритет найціннішим
    });

    const targetProv = provincesList.find(p => !p.hasScorchedEarth && !p.hasPeaceToken) || provincesList[0];

    const botPlayer = gameState.players[botClan as Exclude<ClanType, 'Neutral'>];
    if (!botPlayer || !botPlayer.activeHandTokens) return null;

    // Вибирає найкращу карту (найсильнішу армію або спеціальну карту)
    const validCards = botPlayer.activeHandTokens.filter((t: any) => t.type !== 'Blank');
    if (validCards.length === 0) return null;

    const selectedCard = validCards.sort((a, b) => b.strength - a.strength)[0];

    if (!targetProv.placedTokens) targetProv.placedTokens = [];
    targetProv.placedTokens.push({
      id: `bot-hard-${Date.now()}`,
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
    // Важкий бот вибирає провінції з найбільшою кількістю квіток честі (🌸) або столиці
    validProvinces.sort((a, b) => {
      const scoreA = (a.honorFlowers || 0) * 2 + (a.isCapital ? 5 : 0) + a.baseDefense;
      const scoreB = (b.honorFlowers || 0) * 2 + (b.isCapital ? 5 : 0) + b.baseDefense;
      return scoreB - scoreA;
    });
    return validProvinces[0].id;
  }
}
