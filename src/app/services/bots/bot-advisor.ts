import { Injectable } from '@angular/core';
import { GameState, ClanType, Province, BattleToken } from '../../models/game.model';
import { PROVINCE_ADJACENCY } from '../../models/provinces-data';
import { SecretObjective } from '../secret-objective';
import { RegionCardService } from '../region-card.service';

export interface BotMoveOption {
  provinceId: string;
  token: BattleToken;
  role: 'defend' | 'attack' | 'objective' | 'region_card' | 'bluff';
  score: number;
  expectedAttack: number;
  expectedDefense: number;
  borderCount: number;
  reason: string;
}

@Injectable({
  providedIn: 'root',
})
export class BotAdvisor {
  constructor(
    private objectiveService: SecretObjective,
    private regionCardService: RegionCardService
  ) {}

  public getValidHandTokens(gameState: GameState, botClan: ClanType): BattleToken[] {
    const player = gameState.players[botClan as Exclude<ClanType, 'Neutral'>] as any;
    if (!player || !Array.isArray(player.activeHandTokens)) return [];
    if (player.cantPlaceAttackCardsThisTurn) return [];
    return [...player.activeHandTokens];
  }

  public isTokenValidForProvince(
    gameState: GameState,
    province: Province,
    botClan: ClanType,
    token: BattleToken
  ): boolean {
    const isOwner = province.controllingClan === botClan;
    if (province.hasScorchedEarth || province.hasPeaceToken) return false;
    if (province.hasShrine && !isOwner) return false;

    const placed = province.placedTokens || [];

    if (token.type === 'Blessing') {
      return placed.some(
        pt => pt.clan === botClan && ['Army', 'Navy', 'Shinobi'].includes(pt.token.type)
      );
    }

    if (token.type === 'Diplomacy') {
      return isOwner && !province.hasGlory;
    }

    if (token.type === 'Raid') {
      if (isOwner || province.hasGlory) return false;
      const hasFriendlyCombat = placed.some(
        pt => pt.clan === botClan && ['Army', 'Navy', 'Shinobi'].includes(pt.token.type)
      );
      if (!hasFriendlyCombat) return false;
      const hasShinobi = placed.some(pt => pt.clan === botClan && pt.token.type === 'Shinobi');
      const hasBorder = this.hasLandBorder(gameState, province, botClan);
      const hasNavy = placed.some(pt => pt.clan === botClan && pt.token.type === 'Navy');
      const coastalAccess = Boolean(province.isCoastal || province.hasHarbor) && hasNavy;
      return hasShinobi || hasBorder || coastalAccess;
    }

    if (token.type === 'Shinobi' || token.type === 'Blank') {
      return true;
    }

    if (isOwner) {
      if (token.type === 'Navy') {
        return Boolean(province.isCoastal || province.hasHarbor);
      }
      return true;
    }

    // Атака на чужу або нейтральну провінцію
    if (token.type === 'Navy') {
      return Boolean(province.isCoastal || province.hasHarbor);
    }

    const adjacentIds = PROVINCE_ADJACENCY[province.id] || [];
    const hasValidBorderWithoutPeace = adjacentIds.some(adjId => {
      const adjProv = gameState.provinces[adjId];
      return adjProv && adjProv.controllingClan === botClan && !adjProv.hasPeaceToken;
    });
    if (!hasValidBorderWithoutPeace) return false;

    const controlledBorders = this.getControlledBorderCount(gameState, province, botClan);
    const existingFriendlyCombatCount = placed.filter(
      pt => pt.clan === botClan && ['Army', 'Navy'].includes(pt.token.type)
    ).length;

    return existingFriendlyCombatCount < controlledBorders;
  }

  public hasLandBorder(gameState: GameState, province: Province, botClan: ClanType): boolean {
    const adjacentIds = PROVINCE_ADJACENCY[province.id] || [];
    return adjacentIds.some(adjId => gameState.provinces[adjId]?.controllingClan === botClan);
  }

  public getControlledBorderCount(gameState: GameState, province: Province, botClan: ClanType): number {
    const adjacentIds = PROVINCE_ADJACENCY[province.id] || [];
    return adjacentIds.filter(adjId => {
      const adjProv = gameState.provinces[adjId];
      return adjProv && adjProv.controllingClan === botClan;
    }).length;
  }

  /**
   * Орієнтовна сила ворожих жетонів на провінції:
   * якщо жетон відкритий — беремо реальну силу, якщо закритий намет — орієнтир ~2.5 (діапазон 2-3).
   */
  public estimateEnemyPowerOnProvince(province: Province, botClan: ClanType): {
    enemyTokensCount: number;
    estimatedPower: number;
    hasUnrevealedEnemy: boolean;
  } {
    const placed = province.placedTokens || [];
    const enemyTokens = placed.filter(pt => pt.clan !== botClan);
    let estimatedPower = 0;
    let hasUnrevealedEnemy = false;

    for (const pt of enemyTokens) {
      if (pt.isFaceUp) {
        if (['Army', 'Navy', 'Shinobi'].includes(pt.token.type)) {
          estimatedPower += pt.strength !== undefined ? pt.strength : pt.token.strength;
        } else if (pt.token.type === 'Blessing') {
          estimatedPower += 2;
        }
      } else {
        hasUnrevealedEnemy = true;
        estimatedPower += 2.5;
      }
    }

    return {
      enemyTokensCount: enemyTokens.length,
      estimatedPower,
      hasUnrevealedEnemy,
    };
  }

  public estimateProvinceDefense(gameState: GameState, province: Province, botClan: ClanType): number {
    let defense = (province.baseDefense || 0) + (province.controlTokensFaceUp || 0);

    // Пасивка Фенікса: коли Фенікс атакує столицю, ігнорує 2 захисту столиці
    if (botClan === 'Phoenix' && province.isCapital) {
      defense = Math.max(0, defense - 2);
    }

    // Враховуємо свої вже виставлені бойові жетони та блеф Лева
    const placed = province.placedTokens || [];
    for (const pt of placed) {
      if (pt.clan === botClan) {
        if (['Army', 'Navy', 'Shinobi'].includes(pt.token.type)) {
          defense += pt.strength !== undefined ? pt.strength : pt.token.strength;
        } else if (pt.clan === 'Lion' && pt.token.type === 'Blank') {
          defense += 2;
        }
      }
    }

    return defense;
  }

  public estimateClanAttackOnProvince(
    province: Province,
    botClan: ClanType,
    extraToken?: BattleToken
  ): number {
    const placed = province.placedTokens || [];
    let attack = 0;
    let hasBlessing = extraToken?.type === 'Blessing';

    for (const pt of placed) {
      if (pt.clan === botClan) {
        if (['Army', 'Navy', 'Shinobi'].includes(pt.token.type)) {
          attack += pt.strength !== undefined ? pt.strength : pt.token.strength;
        }
        if (pt.token.type === 'Blessing') {
          hasBlessing = true;
        }
      }
    }

    if (extraToken && ['Army', 'Navy', 'Shinobi'].includes(extraToken.type)) {
      attack += extraToken.strength || 0;
    }

    if (hasBlessing) {
      attack += 2;
    }

    return attack;
  }

  /**
   * Чи провінція допомагає таємній цілі бота (повертає бонусну вагу та чи є цільовою)
   */
  public evaluateObjectiveAffinity(
    gameState: GameState,
    province: Province,
    botClan: ClanType
  ): { isObjectiveTarget: boolean; weight: number } {
    const objective = this.objectiveService.getPlayerObjective(botClan);
    if (!objective) return { isObjectiveTarget: false, weight: 0 };

    // Ціль №5 ("Скромність - ввічливість королів"): вигідніше тримати мало провінцій, але з честю
    if (objective.id === 5) {
      const ownCount = Object.values(gameState.provinces).filter(
        p => p.controllingClan === botClan
      ).length;
      if (province.controllingClan !== botClan && ownCount >= 3) {
        return { isObjectiveTarget: false, weight: -15 };
      }
      return { isObjectiveTarget: false, weight: 0 };
    }

    // Ціль №8 ("Забуті краї"): Тіньові землі
    if (objective.id === 8) {
      const isShadow = province.id === 'shadowlands-north' || province.id === 'shadowlands-south';
      return isShadow ? { isObjectiveTarget: true, weight: 22 } : { isObjectiveTarget: false, weight: 0 };
    }

    // Ціль №11 ("Володар морів"): прибережні провінції / гавані
    if (objective.id === 11) {
      const isCoastal = Boolean(province.isCoastal || province.hasHarbor);
      return isCoastal ? { isObjectiveTarget: true, weight: 14 } : { isObjectiveTarget: false, weight: 0 };
    }

    // Ціль №2 ("Привселюдний Вплив"): нові регіони
    if (objective.id === 2) {
      const ownedRegions = new Set(
        Object.values(gameState.provinces)
          .filter(p => p.controllingClan === botClan && p.regionId)
          .map(p => p.regionId)
      );
      const addsNewRegion = Boolean(province.regionId && !ownedRegions.has(province.regionId));
      return addsNewRegion
        ? { isObjectiveTarget: true, weight: 16 }
        : { isObjectiveTarget: false, weight: 0 };
    }

    // Ціль №1 ("Смарагдова Імперія"): сусідство до своїх провінцій
    if (objective.id === 1) {
      const hasAdjOwn = this.hasLandBorder(gameState, province, botClan);
      return hasAdjOwn ? { isObjectiveTarget: true, weight: 12 } : { isObjectiveTarget: false, weight: 0 };
    }

    // Цілі №3, 4, 6, 7, 9, 10, 12: столиця або регіон конкретного клану
    const clanObjectiveMap: { [id: number]: { clan: string; region: string } } = {
      3: { clan: 'Crane', region: 'Територія Журавля' },
      4: { clan: 'Crab', region: 'Територія Краба' },
      6: { clan: 'Phoenix', region: 'Територія Фенікса' },
      7: { clan: 'Lion', region: 'Територія Лева' },
      9: { clan: 'Dragon', region: 'Територія Дракона' },
      10: { clan: 'Scorpion', region: 'Територія Скорпіона' },
      12: { clan: 'Unicorn', region: 'Територія Єдинорога' },
    };

    const targetInfo = clanObjectiveMap[objective.id];
    if (targetInfo) {
      const matchesCapital = Boolean(province.isCapital && province.capitalOf === targetInfo.clan);
      const matchesRegion = province.regionId === targetInfo.region;
      if (matchesCapital || matchesRegion) {
        return { isObjectiveTarget: true, weight: matchesCapital ? 20 : 15 };
      }
    }

    return { isObjectiveTarget: false, weight: 0 };
  }

  /**
   * Застосування Розвідки (recon): відкриває ворожі намети на найцікавішій провінції з ворожими жетонами
   */
  public tryUseRecon(gameState: GameState, botClan: ClanType): boolean {
    const player = gameState.players[botClan as Exclude<ClanType, 'Neutral'>] as any;
    if (!player?.bonusCards || player.bonusCards.recon <= 0) return false;

    const candidates = Object.values(gameState.provinces)
      .filter(p => (p.placedTokens || []).some(pt => pt.clan !== botClan && !pt.isFaceUp))
      .map(p => {
        const isOwn = p.controllingClan === botClan;
        const honorWeight = (p.honorFlowers || 0) * 6;
        const ownThreatWeight = isOwn ? 12 : 5;
        return { prov: p, score: honorWeight + ownThreatWeight + (p.isCapital ? 6 : 0) };
      })
      .sort((a, b) => b.score - a.score);

    if (candidates.length === 0) return false;

    const target = candidates[0].prov;
    target.placedTokens.forEach((pt: any) => {
      if (pt.clan !== botClan) pt.isFaceUp = true;
    });
    player.bonusCards.recon -= 1;
    gameState.roundLog.push(`🔍 ${botClan} використав Розвідку на провінції ${target.name}.`);
    return true;
  }

  /**
   * Застосування Сюгендзя (shugenja): прибирає один ворожий жетон з небезпечної або цільової провінції
   */
  public tryUseShugenja(gameState: GameState, botClan: ClanType, minThreatScore: number = 10): boolean {
    const player = gameState.players[botClan as Exclude<ClanType, 'Neutral'>] as any;
    if (!player?.bonusCards || player.bonusCards.shugenja <= 0) return false;

    const candidates = Object.values(gameState.provinces)
      .map(p => {
        const enemyIndices = (p.placedTokens || [])
          .map((pt, idx) => ({ pt, idx }))
          .filter(item => item.pt.clan !== botClan);
        if (enemyIndices.length === 0) return null;

        const isOwn = p.controllingClan === botClan;
        const honorWeight = (p.honorFlowers || 0) * 7;
        const capWeight = p.isCapital ? 8 : 0;
        const score = (isOwn ? 14 : 6) + honorWeight + capWeight + enemyIndices.length * 4;

        // Обираємо найсильніший/найнебезпечніший ворожий жетон (якщо відкритий — по силі, інакше перший)
        enemyIndices.sort((a, b) => {
          const strA = a.pt.isFaceUp ? (a.pt.strength ?? a.pt.token.strength ?? 2) : 2.5;
          const strB = b.pt.isFaceUp ? (b.pt.strength ?? b.pt.token.strength ?? 2) : 2.5;
          return strB - strA;
        });

        return { prov: p, tokenIndex: enemyIndices[0].idx, score };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null && x.score >= minThreatScore)
      .sort((a, b) => b.score - a.score);

    if (candidates.length === 0) return false;

    const best = candidates[0];
    best.prov.placedTokens.splice(best.tokenIndex, 1);
    player.bonusCards.shugenja -= 1;
    gameState.roundLog.push(`⛩️ ${botClan} використав Сюгендзя та прибрав ворожий жетон у провінції ${best.prov.name}.`);
    return true;
  }

  /**
   * Базовий/розумний виклик активного скілу клану (Скорпіон або Єдиноріг)
   */
  public tryUseClanActiveSkill(gameState: GameState, botClan: ClanType, smartMode: boolean): boolean {
    const player = gameState.players[botClan as Exclude<ClanType, 'Neutral'>];
    if (!player || player.isSkillUsedThisRound) return false;

    if (botClan === 'Scorpion') {
      const target = Object.values(gameState.provinces).find(p =>
        (p.placedTokens || []).some(pt => pt.clan !== 'Scorpion' && !pt.isFaceUp)
      );
      if (!target) return false;
      target.placedTokens.forEach((pt: any) => {
        if (pt.clan !== 'Scorpion') pt.isFaceUp = true;
      });
      player.isSkillUsedThisRound = true;
      gameState.roundLog.push(`🦂 Скорпіон використав скіл і розкрив ворожі жетони у провінції ${target.name}.`);
      return true;
    }

    if (botClan === 'Unicorn') {
      const provsWithUnicorn = Object.values(gameState.provinces).filter(p =>
        (p.placedTokens || []).some(pt => pt.clan === 'Unicorn')
      );
      if (provsWithUnicorn.length < 2) return false;

      if (!smartMode) {
        const first = provsWithUnicorn[0];
        const second = provsWithUnicorn[1];
        this.swapUnicornTokensBetweenProvinces(first, second);
        player.isSkillUsedThisRound = true;
        gameState.roundLog.push(`🐎 Єдиноріг поміняв місцями свої жетони між ${first.name} та ${second.name}.`);
        return true;
      }

      // У розумному режимі міняємо місцями, якщо це підсилює важливу/атаковану провінцію
      provsWithUnicorn.sort((a, b) => {
        const valA = (a.honorFlowers || 0) * 5 + (a.isCapital ? 6 : 0) + (a.controllingClan === 'Unicorn' ? 4 : 0);
        const valB = (b.honorFlowers || 0) * 5 + (b.isCapital ? 6 : 0) + (b.controllingClan === 'Unicorn' ? 4 : 0);
        return valB - valA;
      });

      const highPriorityProv = provsWithUnicorn[0];
      const lowPriorityProv = provsWithUnicorn[provsWithUnicorn.length - 1];
      const highPower = this.estimateClanAttackOnProvince(highPriorityProv, 'Unicorn');
      const lowPower = this.estimateClanAttackOnProvince(lowPriorityProv, 'Unicorn');

      if (lowPower > highPower) {
        this.swapUnicornTokensBetweenProvinces(lowPriorityProv, highPriorityProv);
        player.isSkillUsedThisRound = true;
        gameState.roundLog.push(`🐎 Єдиноріг перегрупував сили між ${lowPriorityProv.name} та ${highPriorityProv.name}.`);
        return true;
      }
    }

    return false;
  }

  private swapUnicornTokensBetweenProvinces(firstProv: Province, secondProv: Province): void {
    const firstUnicorn = (firstProv.placedTokens || []).filter(pt => pt.clan === 'Unicorn');
    const firstOther = (firstProv.placedTokens || []).filter(pt => pt.clan !== 'Unicorn');
    const secondUnicorn = (secondProv.placedTokens || []).filter(pt => pt.clan === 'Unicorn');
    const secondOther = (secondProv.placedTokens || []).filter(pt => pt.clan !== 'Unicorn');

    firstProv.placedTokens = [...firstOther, ...secondUnicorn];
    secondProv.placedTokens = [...secondOther, ...firstUnicorn];
  }

  /**
   * Застосування найочевидніших не-модальних карт регіонів для бота (без зависань у UI)
   */
  public tryUseSimpleRegionCard(gameState: GameState, botClan: ClanType, smartMode: boolean): boolean {
    const activeCards = this.regionCardService.getActiveRegionCards();
    const ownedCard = activeCards.find(c => c.ownerClan === botClan && c.status === 'owned');
    if (!ownedCard) return false;

    const ownProvinces = Object.values(gameState.provinces).filter(p => p.controllingClan === botClan);
    if (ownProvinces.length === 0) return false;

    // 1. "Благословенна земля" — ставимо святиню на свою важливу провінцію без святині
    if (ownedCard.title === 'Благословенна земля') {
      const candidates = ownProvinces
        .filter(p => !p.hasShrine)
        .sort((a, b) => ((b.honorFlowers || 0) * 5 + (b.isCapital ? 6 : 0)) - ((a.honorFlowers || 0) * 5 + (a.isCapital ? 6 : 0)));
      if (candidates.length > 0 && (!smartMode || (candidates[0].honorFlowers || 0) > 0 || candidates[0].isCapital)) {
        this.regionCardService.completeShrineEffect(candidates[0].id, gameState);
        return true;
      }
    }

    // 2. "Очищення" — знімаємо погром (випалену землю) з провінції з квітами честі
    if (ownedCard.title === 'Очищення') {
      const scorched = Object.values(gameState.provinces)
        .filter(p => p.hasScorchedEarth)
        .sort((a, b) => (b.honorFlowers || 0) - (a.honorFlowers || 0));
      if (scorched.length > 0) {
        this.regionCardService.completeCleansingEffect(scorched[0].id, botClan, gameState);
        return true;
      }
    }

    // 3. "Багатий Врожай" — підсилюємо свою провінцію
    if (ownedCard.title === 'Багатий Врожай') {
      ownProvinces.sort((a, b) => ((b.honorFlowers || 0) * 4 + (b.isCapital ? 5 : 0)) - ((a.honorFlowers || 0) * 4 + (a.isCapital ? 5 : 0)));
      this.regionCardService.completeBountifulHarvestEffect(ownProvinces[0].id, gameState);
      return true;
    }

    return false;
  }

  /**
   * Будує список усіх валідних ходів з оцінкою за заданим планом (оборона -> ціль -> честь/захист/кордони)
   */
  public buildScoredMoves(
    gameState: GameState,
    botClan: ClanType,
    mode: 'easy' | 'medium' | 'hard'
  ): BotMoveOption[] {
    const hand = this.getValidHandTokens(gameState, botClan);
    const provinces = Object.values(gameState.provinces);
    const moves: BotMoveOption[] = [];

    for (const token of hand) {
      for (const prov of provinces) {
        if (!this.isTokenValidForProvince(gameState, prov, botClan, token)) continue;

        const isOwn = prov.controllingClan === botClan;
        const honor = prov.honorFlowers || 0;
        const enemyInfo = this.estimateEnemyPowerOnProvince(prov, botClan);
        const defense = this.estimateProvinceDefense(gameState, prov, botClan);
        const borders = this.getControlledBorderCount(gameState, prov, botClan);
        const objInfo = this.evaluateObjectiveAffinity(gameState, prov, botClan);

        // 1) Оборона власної провінції, на яку напали
        if (isOwn && enemyInfo.enemyTokensCount > 0) {
          const threatGap = enemyInfo.estimatedPower - defense;
          const isCombatOrBluff =
            ['Army', 'Navy', 'Shinobi', 'Blessing', 'Diplomacy'].includes(token.type) ||
            (token.type === 'Blank' && botClan === 'Lion');

          if (isCombatOrBluff) {
            let score = 45 + honor * 9 + (prov.isCapital ? 10 : 0) + objInfo.weight;
            if (threatGap > 0) score += threatGap * 6;
            if (token.type === 'Diplomacy') score += 25; // Миттєвий мир на своїй провінції
            if (token.type === 'Blank' && botClan === 'Lion') score += 12;

            moves.push({
              provinceId: prov.id,
              token,
              role: 'defend',
              score,
              expectedAttack: 0,
              expectedDefense: defense + (token.strength || 0),
              borderCount: borders,
              reason: `Оборона ${prov.name} (честь: ${honor}, ворогів: ${enemyInfo.enemyTokensCount})`,
            });
          }
          continue;
        }

        // 2) Атака або захоплення (не своя провінція)
        if (!isOwn && ['Army', 'Navy', 'Shinobi', 'Raid', 'Blessing'].includes(token.type)) {
          const newAttack = this.estimateClanAttackOnProvince(prov, botClan, token);
          const effectiveDef = defense + enemyInfo.estimatedPower;

          // Захист від програшу через 1 спільний кордон із слабкою картою
          const singleBorderPenalty =
            mode !== 'easy' && borders <= 1 && (token.strength || 0) <= 1 && newAttack < effectiveDef
              ? -28
              : 0;

          const winBonus = newAttack >= effectiveDef ? 18 : -8;
          const honorAndLowDefScore = honor * 10 - defense * 2.5 + (prov.isCapital ? 7 : 0);
          const role: BotMoveOption['role'] = objInfo.isObjectiveTarget ? 'objective' : 'attack';

          const score =
            20 +
            honorAndLowDefScore +
            objInfo.weight +
            winBonus +
            singleBorderPenalty +
            (token.strength || 0) * 1.5;

          moves.push({
            provinceId: prov.id,
            token,
            role,
            score,
            expectedAttack: newAttack,
            expectedDefense: effectiveDef,
            borderCount: borders,
            reason: `${role === 'objective' ? 'Ціль' : 'Атака'} ${prov.name} (честь: ${honor}, зах: ${defense.toFixed(1)}, корд: ${borders})`,
          });
        }

        // 3) Підсилення своєї провінції (наприклад, для таємної цілі або нового регіону)
        if (isOwn && ['Army', 'Navy', 'Shinobi', 'Blessing', 'Diplomacy'].includes(token.type)) {
          const score = 10 + honor * 5 + objInfo.weight + (prov.isCapital ? 4 : 0);
          moves.push({
            provinceId: prov.id,
            token,
            role: objInfo.isObjectiveTarget ? 'objective' : 'region_card',
            score,
            expectedAttack: 0,
            expectedDefense: defense + (token.strength || 0),
            borderCount: borders,
            reason: `Укріплення ${prov.name}`,
          });
        }

        // 4) Блеф (Blank)
        if (token.type === 'Blank') {
          const lionBonus = botClan === 'Lion' && isOwn ? 16 : 0;
          const score = mode === 'easy' ? 14 : 4 + lionBonus;
          moves.push({
            provinceId: prov.id,
            token,
            role: 'bluff',
            score,
            expectedAttack: 0,
            expectedDefense: defense + lionBonus,
            borderCount: borders,
            reason: `Блеф на ${prov.name}`,
          });
        }
      }
    }

    return moves;
  }
  
}
