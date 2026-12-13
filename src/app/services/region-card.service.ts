import { Injectable, NgZone } from '@angular/core';
import { Subject } from 'rxjs'; // Імпортуємо Subject

export interface RegionCard {
  id: string;
  regionId: string;       // До якого регіону належить карта (наприклад, 'Краб', 'Журавель', тощо)
  title: string;          // Назва карти (наприклад, 'Рокіровка')
  description: string;    // Опис ефекту
  status: 'pool' | 'owned' | 'discarded'; // Статус: у пулі, у гравця, чи у скиді
  ownerClan?: string | null;             // Клан, який зараз володіє цією картою
  clan?: string; // До якого регіону належить карта (наприклад, 'Краб', 'Журавель', тощо)
}

@Injectable({
  providedIn: 'root',
})
export class RegionCardService {
  private closeRokirovkaModalSubject = new Subject<void>();
  closeRokirovkaModal$ = this.closeRokirovkaModalSubject.asObservable();
  // Повний список усіх 22 карт регіонів (по 2 на регіон)
 private allRegionCards: RegionCard[] = [
    // КРАБ (Територія Краба)
    { id: 'crab-1', clan: 'crab', regionId: 'Територія Краба', title: 'Рокіровка', description: 'Виберіть одну картку армії, флоту чи шинобі у вашому скиді і верніть його у ваш актив (у ширму). Потім виберіть 1 жетон битви і або викиньте його у скид або розмістіть у ваш запас.', status: 'pool' },
    { id: 'crab-2', clan: 'crab', regionId: 'Територія Краба', title: 'Вихід до моря', description: 'Розмістіть материкову провінцію і помістіть там іконку порту. Тепер ця провінція рахується прибережною.', status: 'pool' },
    
    // ЖУРАВЕЛЬ (Територія Журавля)
    { id: 'crane-1', clan: 'crane', regionId: 'Територія Журавля', title: 'Дипломатична місія', description: 'Виберіть провінцію і помістіть туди значок миру. Якщо цю провінцію контролює інший гравець, помістіть 2 жетони контролю в любу свою провінцію.', status: 'pool' },
    { id: 'crane-2', clan: 'crane', regionId: 'Територія Журавля', title: 'Кодекс честі', description: 'Виберіть 2 провінції (крім тіньових земель) і помістіть в кожну з них по 1 бонусу честі.', status: 'pool' },

    // ДРАКОН (Територія Дракона)
    { id: 'dragon-1', clan: 'dragon', regionId: 'Територія Дракона', title: 'Благословенна земля', description: 'Виберіть провінцію і помістіть у неї жетон святині. Цю провінцію не можна атакувати, але гравець може з неї атакувати сусідні провінції.', status: 'pool' },
    { id: 'dragon-2', clan: 'dragon', regionId: 'Територія Дракона', title: 'Рух до цілі', description: 'Виберіть 2 підконтрольні вам провінції, і помістіть в кожну з них по 1 жетону контролю.', status: 'pool' },

    // ЛЕВ (Територія Лева)
    { id: 'lion-1', clan: 'lion', regionId: 'Територія Лева', title: 'Бусідо', description: 'Виберіть провінцію (крім тіньових земель), і замініть її честь на рівно 4.', status: 'pool' },
    { id: 'lion-2', clan: 'lion', regionId: 'Територія Лева', title: 'Шляхетна битва', description: 'Виберіть провінцію і розмíстíть на нíй жетон "Слави", тепер в цiй провiнцiї не можна ставити жетон дипломатíї чи погрому.', status: 'pool' },

    // ФЕНІКС (Територія Фенікса)
    { id: 'phoenix-1', clan: 'phoenix', regionId: 'Територія Фенікса', title: 'Підтримка Камі', description: 'Виберіть провінцію (крім тіньових земель) і помістіть там бонус до захисту +2', status: 'pool' },
    { id: 'phoenix-2', clan: 'phoenix', regionId: 'Територія Фенікса', title: 'Очищення', description: 'Заберіть з любої провінції жетон спаленої землі та помістіть туди два жетони захисту', status: 'pool' },

    // СКОРПІОН (Територія Скорпіона)
    { id: 'scorpion-1', clan: 'scorpion', regionId: 'Територія Скорпіона', title: 'Вогні повстання', description: 'Заберіть з любої провінції жетон миру, якщо ви контролюєте цю провінцію то поставте туди 2 жетони захисту', status: 'pool' },
    { id: 'scorpion-2', clan: 'scorpion', regionId: 'Територія Скорпіона', title: 'Шпигунська мережа', description: 'Виберіть гравця і подивíться на його картки атаки в його ширмi, цей гравець не може використовувати пустий жетон в цьому раундi.', status: 'pool' },

    // ЄДИНОРІГ (Територíя Єдинorога)
    { id: 'unicorn-1', clan: 'unicorn', regionId: 'Територíя Єдинorога', title: 'Пiдкрiплення', description: 'Виберiть двi картки армiї у вашому скидi i вернiть його у ваш актив (у ширму). Потiм виберiть 2 жетони битви i або викиньте їх у скид або розмiстiть у ваш запас.', status: 'pool' },
    { id: 'unicorn-2', clan: 'unicorn', regionId: 'Територíя Єдинorога', title: 'Культурний обмiн', description: 'Виберiть провiнцiю пiд вашим контролем i провiнцiю пiд контролем вашого супротивника i помiняйте всi жетони контролю мiсцями пiсля чого власнiсть провiнцiiв теж помiняється.', status: 'pool' },

    
    // ТІНЬОВІ ЗЕМЛІ (Територія Тіньових Земель) — оскільки в базі це один регіон на дві провінції, розіб'ємо на дві карти під цей regionId
    { id: 'nords-shadowlands-1', clan: 'norshadowlands', regionId: 'Територія північних Тіньових Земель', title: 'Вбивство слабких', description: 'Скиньте карту битви з вашого активу в скид, в цьому ході ви не можете розміщувати карти атаки, потім виберіть 2 любих намета ворогів на карті і відправте їх у скид.', status: 'pool' },
    { id: 'nords-shadowlands-2', clan: 'norshadowlands', regionId: 'Територія північних Тіньових Земель', title: 'Контракт з дияволом', description: 'Заберіть один жетон контролю з вашої провінції  (крім тіньових земель), потім відкрийте 4 ворожі намети на карті, і виберіть один з них який піде у скид.', status: 'pool' },
    // ПІВДЕННІ ТІНЬОВІ ЗЕМЛІ (Територія Південних Тіньових Земель)
    { id: 'south-shadowlands-1', clan: 'southshadowlands', regionId: 'Територія південних Тіньових Земель', title: 'Воскресíння мертвих', description: 'Заберіть один жетон контролю з вашої провінції і скиньте його в скид, після чого з скиду виберіть картку атаки і помістіть на карту гри.', status: 'pool' },
    { id: 'south-shadowlands-2', clan: 'southshadowlands', regionId: 'Територія південних Тіньових Земель', title: 'Влада жаху', description: 'Заберіть ваш жетон контролю з любої вашої провінції після чого можете забрати особливі жетони з карти.', status: 'pool' },

    // ОСТРОВИ ШОВКОВИХ ШЛЯХІВ
    { id: 'silk-1', clan: 'silk', regionId: 'Острови Шовкових Шляхів', title: 'Піратські набіги', description: 'Виберіть любу провінцію, і помістіть у неї жетон випаленої землі. Якщо провінція Ваша — помістіть 3 жетони контролю в іншу вашу провінцію.', status: 'pool' },
    { id: 'silk-2', clan: 'silk', regionId: 'Острови Шовкових Шляхів', title: 'Процвітання', description: 'Виберіть 1 провíнцiю (крiм тiньових земель) i помiстiть туди +2 бонуси честi.', status: 'pool' },

    // УЗБЕРЕЖЖЯ ТОРГОВЦІВ
    { id: 'merchant-1', clan: 'merchant', regionId: 'Узбережжя Торговців', title: 'Народне ополчення', description: 'Виберіть 2 провінції (крім тیньових земель) і помíст³те в кожну з них +1 до жетон³в захисту.', status: 'pool' },
    { id: 'merchant-2', clan: 'merchant', regionId: 'Узбережжя Торговц³в', title: 'Багатий Врожай', description: 'Вибер³те пров³нц³ю п³д вашим контролем і пом³ст³те туди 2 жетони контролю.', status: 'pool' }
  ];

  // Стан виконання карти регіону Рокіровка
  public rokirovkaEffect: {
    cardId: string;
    clan: string;
    step: 'select_from_discard' | 'select_from_hand';
    selectedDiscardToken?: any;
    timer: number;
    timerInterval?: any;
  } | null = null;

  // Стан виконання карти регіону "Вихід до моря"
  public harborEffect: {
    cardId: string;
    clan: string;
    timer: number;
    timerInterval?: any;
  } | null = null;

  // Стан виконання карти регіону "Дипломатична місія"
  public diplomacyEffect: {
    cardId: string;
    clan: string;
    step: 'select_target_province' | 'select_first_own_province' | 'select_second_own_province';
    targetProvinceId?: string;
    timer: number;
    timerInterval?: any;
  } | null = null;

  // Стан виконання карти регіону "Кодекс честі"
  public honorCodeEffect: {
    cardId: string;
    clan: string;
    step: 'select_first_province' | 'select_second_province';
    firstProvinceId?: string;
    timer: number;
    timerInterval?: any;
  } | null = null;

  // Стан виконання карти регіону "Благословенна земля"
  public shrineEffect: {
    cardId: string;
    clan: string;
    timer: number;
    timerInterval?: any;
  } | null = null;
  // Стан виконання карти регіону "Рух до цілі"
  public targetMovementEffect: {
    cardId: string;
    clan: string;
    step: 'select_first_province' | 'select_second_province';
    firstProvinceId?: string;
    timer: number;
    timerInterval?: any;
  } | null = null;

  // Стан виконання карти регіону "Бусідо"
  public bushidoEffect: {
    cardId: string;
    clan: string;
    timer: number;
    timerInterval?: any;
  } | null = null;

  // Стан виконання карти регіону "Шляхетна битва"
  public gloryEffect: {
    cardId: string;
    clan: string;
    timer: number;
    timerInterval?: any;
  } | null = null;

  // Стан виконання карти регіону "Підтримка Камі"
  public kamiSupportEffect: {
    cardId: string;
    clan: string;
    timer: number;
    timerInterval?: any;
  } | null = null;

  // Стан виконання карти регіону "Очищення"
  public cleansingEffect: {
    cardId: string;
    clan: string;
    timer: number;
    timerInterval?: any;
  } | null = null;

  // Стан виконання карти регіону "Вогні повстання"
  public firesOfRebellionEffect: {
    cardId: string;
    clan: string;
    timer: number;
    timerInterval?: any;
  } | null = null;
  // Стан виконання карти регіону "Шпигунська мережа"
  public spyNetworkEffect: {
    cardId: string;
    clan: string; // Клан Скорпіона, що розігрує карту
    step: 'select_target_clan' | 'view_hand';
    targetClan: string | null;
    timer: number;
    timerInterval?: any;
  } | null = null;

  // Стан виконання карти регіону "Підкріплення" (Єдиноріг)
  public reinforcementEffect: {
    cardId: string;
    clan: string;
    step: 'select_two_from_discard' | 'select_two_from_hand';
    selectedTokens: any[]; // Дві вибрані карти армії зі скиду
    timer: number;
    timerInterval?: any;
  } | null = null;

  // Стан виконання карти регіону "Культурний обмін"
  public culturalExchangeEffect: {
    cardId: string;
    clan: string;
    step: 'select_own_province' | 'select_enemy_province';
    ownProvinceId?: string;
    timer: number;
    timerInterval?: any;
  } | null = null;

  // Стан виконання карти регіону "Воскресіння мертвих" (Південні Тіньові Землі)
  public resurrectionEffect: {
    cardId: string;
    clan: string;
    step: 'select_province_for_sacrifice' | 'select_card_from_discard' | 'place_on_map';
    sacrificedProvinceId?: string;
    selectedAttackCard?: any;
    timer: number;
    timerInterval?: any;
  } | null = null;

  // Стан виконання карти регіону "Влада жаху" (Південні Тіньові Землі)
  public terrorRuleEffect: {
    cardId: string;
    clan: string;
    step: 'select_province_for_sacrifice' | 'remove_special_tokens';
    removedCount: number; // Скільки жетонів уже прибрано (максимум 2)
    timer: number;
    timerInterval?: any;
  } | null = null;

  // Стан виконання карти регіону "Вбивство слабких" (Північні Тіньові Землі)
  public murderOfWeakEffect: {
    cardId: string;
    clan: string;
    step: 'select_card_from_hand' | 'remove_enemy_tents';
    removedCount: number; // Скільки ворожих наметів уже прибрано (максимум 2)
    timer: number;
    timerInterval?: any;
  } | null = null;
 
  // Стан виконання карти регіону "Контракт з дияволом" (Північні Тіньові Землі)
  public devilContractEffect: {
    cardId: string;
    clan: string;
    step: 'select_province_for_sacrifice' | 'select_4_enemy_tents' | 'select_tent_to_destroy';
    selectedTentsToReveal: Array<{ provinceId: string; tokenIndex: number; token: any }>; // Зібрані гравцем 4 намети
    revealedTents: Array<{ provinceId: string; tokenIndex: number; token: any }>; // Відкриті намети для фінального вибору
    timer: number;
    timerInterval?: any;
  } | null = null;

  // Стан виконання карти регіону "Піратські набіги" (Острови Шовкових Шляхів)
  public pirateRaidsEffect: {
    cardId: string;
    clan: string;
    step: 'select_target_province' | 'select_province_for_bonus';
    scorchedProvinceId?: string; // Провінція, яку спалили
    timer: number;
    timerInterval?: any;
  } | null = null;
  // Стан виконання карти регіону "Процвітання" (Острови Шовкових Шляхів)
  public prosperityEffect: {
    cardId: string;
    clan: string;
    timer: number;
    timerInterval?: any;
  } | null = null;

  // Стан виконання карти регіону "Народне ополчення" (Узбережжя Торговців)
  public militiaEffect: {
    cardId: string;
    clan: string;
    selectedProvinceIds: string[]; // Обрані дві провінції (0/2)
    timer: number;
    timerInterval?: any;
  } | null = null;

  // Стан виконання карти регіону "Багатий Врожай" (Узбережжя Торговців)
  public bountifulHarvestEffect: {
    cardId: string;
    clan: string;
    timer: number;
    timerInterval?: any;
  } | null = null;

  // Активні картки регіонів, задіяні в поточній партії (по 1 на кожен регіон)
  private activeGameRegionCards: RegionCard[] = [];

  constructor(private ngZone: NgZone) {}

  // Ініціалізація партії: вибирає випадково по 1 карті на кожен унікальний регіон
  initializeNewGameRegionCards(): void {
    const regionsMap = new Map<string, RegionCard[]>();

    // Групуємо всі карти за регіонами
    this.allRegionCards.forEach(card => {
      if (!regionsMap.has(card.regionId)) {
        regionsMap.set(card.regionId, []);
      }
      regionsMap.get(card.regionId)!.push(card);
    });

    this.activeGameRegionCards = [];

    // Для кожного регіону випадково вибираємо рівно 1 карту
    regionsMap.forEach((cards, regionId) => {
      const randomIndex = Math.floor(Math.random() * cards.length);
      const selectedCard = { ...cards[randomIndex], status: 'pool' as const, ownerClan: null };
      this.activeGameRegionCards.push(selectedCard);
    });
  }

  // Отримати активні картки регіонів поточної гри
  getActiveRegionCards(): RegionCard[] {
    return this.activeGameRegionCards;
  }
  /**
   * Відновлює стан активних карток регіонів із завантаженого сейву
   */
  setActiveRegionCards(cards: RegionCard[]): void {
    if (Array.isArray(cards)) {
      this.activeGameRegionCards = cards;
    }
  }

  // Перевірка володіння регіоном (викликається при зміні контролю провінцій)
  // Якщо клан контролює ВСІ провінції певного регіону, він отримує активну карту цього регіону
  // Оновлений метод для перевірки регіонів по всій мапі для всіх кланів
  updateRegionControl(provinces: { [id: string]: any }, playersMap: { [clan: string]: any }): void {
    if (!provinces || !playersMap) return;

    const activeClans = Object.keys(playersMap);
    
    // Спершу скидаємо в пул ті карти, чиї власники більше не контролюють весь регіон
    this.activeGameRegionCards.forEach(card => {
      if (card.status === 'owned' && card.ownerClan) {
        const owner = card.ownerClan;
        // Перевіряємо, чи цей клан досі володіє всіма провінціями цього регіону
        const regionProvIds = Object.values(provinces)
          .filter((p: any) => p.regionId === card.regionId)
          .map((p: any) => p.id);
        
        const controlsAll = regionProvIds.length > 0 && regionProvIds.every(id => provinces[id]?.controllingClan === owner);
        
        if (!controlsAll) {
          card.status = 'pool';
          card.ownerClan = null;
        }
      }
    });

    // Тепер перевіряємо, чи якийсь клан повністю захопив новий регіон
    activeClans.forEach(clan => {
      const regionProvinces = new Map<string, { total: number; controlledByClan: number }>();

      Object.values(provinces).forEach((p: any) => {
        if (!p || !p.regionId) return;
        if (!regionProvinces.has(p.regionId)) {
          regionProvinces.set(p.regionId, { total: 0, controlledByClan: 0 });
        }
        const data = regionProvinces.get(p.regionId)!;
        data.total++;
        if (p.controllingClan === clan) {
          data.controlledByClan++;
        }
      });

      regionProvinces.forEach((data, regionId) => {
        const card = this.activeGameRegionCards.find(c => c.regionId === regionId);
        if (!card) return;

        // Якщо клан контролює всі провінції регіону і карта зараз в пулі
        if (data.total > 0 && data.controlledByClan === data.total && card.status === 'pool') {
          card.status = 'owned';
          card.ownerClan = clan;
        }
      });
    });
  }

  // Використання карти регіону гравцем (переходить у статус 'discarded')
  useRegionCard(cardId: string, clan: string): boolean {
    const card = this.activeGameRegionCards.find(c => c.id === cardId);
    if (card && card.status === 'owned' && card.ownerClan === clan) {
      card.status = 'discarded';
      card.ownerClan = null;
      return true;
    }
    return false;
  }
  // Отримати кількість карт регіонів, які зараз на руках у конкретного клану
  getOwnedCardsCountForClan(clan: string): number {
    return this.activeGameRegionCards.filter(
      card => card.status === 'owned' && card.ownerClan === clan
    ).length;
  }
  /**
   * Запуск ефекту Рокіровки
   */
  startRokirovkaEffect(cardId: string, clan: string, onTimeout: () => void): boolean {
    this.rokirovkaEffect = {
      cardId: cardId,
      clan: clan,
      step: 'select_from_discard',
      timer: 10
    };
    // Запускаємо 10-секундний таймер через NgZone, щоб він оновлював UI незалежно від руху мишки
    if (this.rokirovkaEffect.timerInterval) clearInterval(this.rokirovkaEffect.timerInterval);
    // Запускаємо 10-секундний таймер
    this.rokirovkaEffect.timerInterval = setInterval(() => {
      this.ngZone.run(() => {
        if (this.rokirovkaEffect && this.rokirovkaEffect.timer > 0) {
          this.rokirovkaEffect.timer--;
        } else {
          // Таймер добіг до 0 у модалці скиду: закриваємо ширму і списуємо карту регіону
          if (this.rokirovkaEffect) {
            const cardId = this.rokirovkaEffect.cardId;
            const clan = this.rokirovkaEffect.clan;
            this.useRegionCard(cardId, clan); // карта регіону зникає / використовується
          }
          this.cancelRokirovkaEffect();
          this.closeRokirovkaModalSubject.next(); // повідомляємо підписників, що модалка закрилася
          onTimeout();
        }

      });
    }, 1000);

    return true;
  }

  /**
   * Крок 1: Гравець вибрав картку зі скиду (Армія, Флот, Шинобі)
   */
  selectCardFromDiscard(token: any, gameState: any): void {
    if (!this.rokirovkaEffect) return;
    
    const clan = this.rokirovkaEffect.clan;
    const player = gameState.players[clan];
    if (!player) return;

    // 1. Видаляємо картку зі скиду
    player.discardPile = player.discardPile.filter((t: any) => t.id !== token.id);

    // 2. Додаємо в активну руку (ширму) з прапорцем для зеленої обводки
    const highlightedToken = { ...token, isNewlyAdded: true } as any;
    player.activeHandTokens.push(highlightedToken);
    // 3. ПОЗНАЧАЄМО КАРТУ РЕГІОНУ ЯК ВИКОРИСТАНУ (ВХОДИТЬ У DISCARDED)
    this.useRegionCard(this.rokirovkaEffect.cardId, clan);

    // 3. Повністю закриваємо ефект Рокіровки (модалка скиду закриється, відкриється ширма player-screen)
    this.cancelRokirovkaEffect();
    this.closeRokirovkaModalSubject.next();
  }

  /**
   * Крок 2: Завершення Рокіровки (вибір карти з ширми для скиду або запасу)
   */
  completeRokirovkaEffect(handTokenToDiscard: any, gameState: any): void {
    if (!this.rokirovkaEffect) return;

    const clan = this.rokirovkaEffect.clan;
    const player = gameState.players[clan];

    if (player && handTokenToDiscard) {
      // 1. Видаляємо обрану карту з ширми (ту, яку гравець клікнув на кроці 8)
      player.activeHandTokens = player.activeHandTokens.filter((t: any) => t.id !== handTokenToDiscard.id);

      // 2. Відправляємо її у скид
      player.discardPile.push(handTokenToDiscard);

      // 3. Знімаємо мітку newlyAdded з поверненої карти, щоб підсвічування зникло або залишалось за бажанням
      player.activeHandTokens.forEach((t: any) => {
        delete t.isNewlyAdded;
      });

      gameState.roundLog.push(`⛩️ Клан ${clan} успішно завершив рокіровку.`);
    }

    this.cancelRokirovkaEffect();
  }

  /**
   * Скасування / згорання ефекту (якщо час вийшов)
   */
  cancelRokirovkaEffect(): void {
    // if (this.rokirovkaEffect) {
    //   // Якщо час вийшов і гравець нічого не вибрав — карта регіону все одно вважається використаною (зникає)
    //   this.useRegionCard(this.rokirovkaEffect.cardId, this.rokirovkaEffect.clan);
    // }
    if (this.rokirovkaEffect && this.rokirovkaEffect.timerInterval) {
      clearInterval(this.rokirovkaEffect.timerInterval);
    }
    this.rokirovkaEffect = null;
    this.closeRokirovkaModalSubject.next(); // Закриваємо модалку при відмініі
  }

  /* Карта регіону  ВИХІД ДО МОРЯ */
  startHarborEffect(cardId: string, clan: string, onTimeout: () => void): boolean {
    this.harborEffect = {
      cardId: cardId,
      clan: clan,
      timer: 10
    };

    if (this.harborEffect.timerInterval) {
      clearInterval(this.harborEffect.timerInterval);
    }

    this.harborEffect.timerInterval = setInterval(() => {
      this.ngZone.run(() => {
        if (this.harborEffect && this.harborEffect.timer > 0) {
          this.harborEffect.timer--;
        } else {
          // Час вийшов: списуємо картку регіону
          if (this.harborEffect) {
            this.useRegionCard(this.harborEffect.cardId, this.harborEffect.clan);
          }
          this.cancelHarborEffect();
          onTimeout();
        }
        this.closeRokirovkaModalSubject.next(); // Використовуємо наш потік для оновлення UI
      });
    }, 1000);

    return true;
  }

  cancelHarborEffect(): void {
    if (this.harborEffect && this.harborEffect.timerInterval) {
      clearInterval(this.harborEffect.timerInterval);
    }
    this.harborEffect = null;
    this.closeRokirovkaModalSubject.next();
  }

  completeHarborEffect(provinceId: string, gameState: any): void {
    if (!this.harborEffect) return;

    const { cardId, clan } = this.harborEffect;
    const province = gameState.provinces[provinceId];

    if (province) {
      // Робимо провінцію прибережною та додаємо іконку порту
      province.isCoastal = true;
      province.hasHarbor = true;
      
      gameState.roundLog.push(`⚓ Клан ${clan} побудував порт у провінції ${province.name}! Тепер вона прибережна.`);

      // Списуємо картку регіону
      this.useRegionCard(cardId, clan);
    }

    this.cancelHarborEffect();
  }

  /* Карта регіону  ДИПЛОМАТИЧНА МІСІЯ */
  startDiplomacyEffect(cardId: string, clan: string, onTimeout: () => void): boolean {
    this.diplomacyEffect = {
      cardId: cardId,
      clan: clan,
      step: 'select_target_province',
      timer: 10
    };

    if (this.diplomacyEffect.timerInterval) {
      clearInterval(this.diplomacyEffect.timerInterval);
    }

    this.diplomacyEffect.timerInterval = setInterval(() => {
      this.ngZone.run(() => {
        if (this.diplomacyEffect && this.diplomacyEffect.timer > 0) {
          this.diplomacyEffect.timer--;
        } else {
          // Час вийшов: списуємо картку регіону
          if (this.diplomacyEffect) {
            this.useRegionCard(this.diplomacyEffect.cardId, this.diplomacyEffect.clan);
          }
          this.cancelDiplomacyEffect();
          onTimeout();
        }
        this.closeRokirovkaModalSubject.next();
      });
    }, 1000);

    return true;
  }

  cancelDiplomacyEffect(): void {
    if (this.diplomacyEffect && this.diplomacyEffect.timerInterval) {
      clearInterval(this.diplomacyEffect.timerInterval);
    }
    this.diplomacyEffect = null;
    this.closeRokirovkaModalSubject.next();
  }

  /* Карта регіону  КОДЕКС ЧЕСТІ */
  startHonorCodeEffect(cardId: string, clan: string, onTimeout: () => void): boolean {
    this.honorCodeEffect = {
      cardId: cardId,
      clan: clan,
      step: 'select_first_province',
      timer: 10
    };

    if (this.honorCodeEffect.timerInterval) {
      clearInterval(this.honorCodeEffect.timerInterval);
    }

    this.honorCodeEffect.timerInterval = setInterval(() => {
      this.ngZone.run(() => {
        if (this.honorCodeEffect && this.honorCodeEffect.timer > 0) {
          this.honorCodeEffect.timer--;
        } else {
          if (this.honorCodeEffect) {
            this.useRegionCard(this.honorCodeEffect.cardId, this.honorCodeEffect.clan);
          }
          this.cancelHonorCodeEffect();
          onTimeout();
        }
        this.closeRokirovkaModalSubject.next();
      });
    }, 1000);

    return true;
  }

  cancelHonorCodeEffect(): void {
    if (this.honorCodeEffect && this.honorCodeEffect.timerInterval) {
      clearInterval(this.honorCodeEffect.timerInterval);
    }
    this.honorCodeEffect = null;
    this.closeRokirovkaModalSubject.next();
  }

  /* Карта регіону  БЛАГОСЛОВЕННА ЗЕМЛЯ */
  startShrineEffect(cardId: string, clan: string, onTimeout: () => void): boolean {
    this.shrineEffect = {
      cardId: cardId,
      clan: clan,
      timer: 10
    };

    if (this.shrineEffect.timerInterval) {
      clearInterval(this.shrineEffect.timerInterval);
    }

    this.shrineEffect.timerInterval = setInterval(() => {
      this.ngZone.run(() => {
        if (this.shrineEffect && this.shrineEffect.timer > 0) {
          this.shrineEffect.timer--;
        } else {
          if (this.shrineEffect) {
            this.useRegionCard(this.shrineEffect.cardId, this.shrineEffect.clan);
          }
          this.cancelShrineEffect();
          onTimeout();
        }
        this.closeRokirovkaModalSubject.next();
      });
    }, 1000);

    return true;
  }

  cancelShrineEffect(): void {
    if (this.shrineEffect && this.shrineEffect.timerInterval) {
      clearInterval(this.shrineEffect.timerInterval);
    }
    this.shrineEffect = null;
    this.closeRokirovkaModalSubject.next();
  }

  completeShrineEffect(provinceId: string, gameState: any): void {
    if (!this.shrineEffect) return;

    const { cardId, clan } = this.shrineEffect;
    const province = gameState.provinces[provinceId];

    if (province) {
      // Ставимо жетон святині та робимо провінцію своєю (або залишаємо контроль гравця)
      province.hasShrine = true;
      province.controllingClan = clan as any;

      gameState.roundLog.push(`⛩️ Клан ${clan} звів святиню у провінції ${province.name}! Цю землю тепер не можна атакувати.`);

      // Списуємо картку регіону
      this.useRegionCard(cardId, clan);
    }

    this.cancelShrineEffect();
  }

  /* Карта регіону  РУХ ДО ЦІЛІ */
  startTargetMovementEffect(cardId: string, clan: string, onTimeout: () => void): boolean {
    this.targetMovementEffect = {
      cardId: cardId,
      clan: clan,
      step: 'select_first_province',
      timer: 10
    };

    if (this.targetMovementEffect.timerInterval) {
      clearInterval(this.targetMovementEffect.timerInterval);
    }

    this.targetMovementEffect.timerInterval = setInterval(() => {
      this.ngZone.run(() => {
        if (this.targetMovementEffect && this.targetMovementEffect.timer > 0) {
          this.targetMovementEffect.timer--;
        } else {
          if (this.targetMovementEffect) {
            this.useRegionCard(this.targetMovementEffect.cardId, this.targetMovementEffect.clan);
          }
          this.cancelTargetMovementEffect();
          onTimeout();
        }
        this.closeRokirovkaModalSubject.next();
      });
    }, 1000);

    return true;
  }

  cancelTargetMovementEffect(): void {
    if (this.targetMovementEffect && this.targetMovementEffect.timerInterval) {
      clearInterval(this.targetMovementEffect.timerInterval);
    }
    this.targetMovementEffect = null;
    this.closeRokirovkaModalSubject.next();
  }

  /* Карта регіону  БУСІДО */
  startBushidoEffect(cardId: string, clan: string, onTimeout: () => void): boolean {
    this.bushidoEffect = {
      cardId: cardId,
      clan: clan,
      timer: 10
    };

    if (this.bushidoEffect.timerInterval) {
      clearInterval(this.bushidoEffect.timerInterval);
    }

    this.bushidoEffect.timerInterval = setInterval(() => {
      this.ngZone.run(() => {
        if (this.bushidoEffect && this.bushidoEffect.timer > 0) {
          this.bushidoEffect.timer--;
        } else {
          if (this.bushidoEffect) {
            this.useRegionCard(this.bushidoEffect.cardId, this.bushidoEffect.clan);
          }
          this.cancelBushidoEffect();
          onTimeout();
        }
        this.closeRokirovkaModalSubject.next();
      });
    }, 1000);

    return true;
  }

  cancelBushidoEffect(): void {
    if (this.bushidoEffect && this.bushidoEffect.timerInterval) {
      clearInterval(this.bushidoEffect.timerInterval);
    }
    this.bushidoEffect = null;
    this.closeRokirovkaModalSubject.next();
  }

  completeBushidoEffect(provinceId: string, gameState: any): void {
    if (!this.bushidoEffect) return;

    const { cardId, clan } = this.bushidoEffect;
    const province = gameState.provinces[provinceId];

    if (province) {
      if (province.originalHonorFlowers === undefined) {
        province.originalHonorFlowers = province.honorFlowers || 0;
      }
      // Встановлюємо значення очок честі рівно на 4
      province.honorFlowers = 4;

      gameState.roundLog.push(`🦁 Бусідо застосовано: честь провінції ${province.name} встановлено на рівно 4.`);

      // Списуємо картку регіону
      this.useRegionCard(cardId, clan);
    }

    this.cancelBushidoEffect();
  }
  /* Карта регіону  ШЛЯХЕТНА БИТВА */
  startGloryEffect(cardId: string, clan: string, onTimeout: () => void): boolean {
    this.gloryEffect = {
      cardId: cardId,
      clan: clan,
      timer: 10
    };

    if (this.gloryEffect.timerInterval) {
      clearInterval(this.gloryEffect.timerInterval);
    }

    this.gloryEffect.timerInterval = setInterval(() => {
      this.ngZone.run(() => {
        if (this.gloryEffect && this.gloryEffect.timer > 0) {
          this.gloryEffect.timer--;
        } else {
          if (this.gloryEffect) {
            this.useRegionCard(this.gloryEffect.cardId, this.gloryEffect.clan);
          }
          this.cancelGloryEffect();
          onTimeout();
        }
        this.closeRokirovkaModalSubject.next();
      });
    }, 1000);

    return true;
  }

  cancelGloryEffect(): void {
    if (this.gloryEffect && this.gloryEffect.timerInterval) {
      clearInterval(this.gloryEffect.timerInterval);
    }
    this.gloryEffect = null;
    this.closeRokirovkaModalSubject.next();
  }

  completeGloryEffect(provinceId: string, gameState: any): void {
    if (!this.gloryEffect) return;

    const { cardId, clan } = this.gloryEffect;
    const province = gameState.provinces[provinceId];

    if (province) {
      // Розміщуємо жетон Слави та очищаємо старі статуси Миру/Погрому (замінюємо їх)
      province.hasGlory = true;
      province.hasPeaceToken = false;
      province.hasScorchedEarth = false;

      gameState.roundLog.push(`🦁 Шляхетна битва: на провінції ${province.name} встановлено жетон Слави. Попередні жетони миру чи погрому скасовано.`);

      // Списуємо картку регіону
      this.useRegionCard(cardId, clan);
    }

    this.cancelGloryEffect();
  }

  // Карта регіону  ПІДТРИМКА КАМІ
  startKamiSupportEffect(cardId: string, clan: string, onTimeout: () => void): boolean {
    this.kamiSupportEffect = {
      cardId: cardId,
      clan: clan,
      timer: 10
    };

    if (this.kamiSupportEffect.timerInterval) {
      clearInterval(this.kamiSupportEffect.timerInterval);
    }

    this.kamiSupportEffect.timerInterval = setInterval(() => {
      this.ngZone.run(() => {
        if (this.kamiSupportEffect && this.kamiSupportEffect.timer > 0) {
          this.kamiSupportEffect.timer--;
        } else {
          if (this.kamiSupportEffect) {
            this.useRegionCard(this.kamiSupportEffect.cardId, this.kamiSupportEffect.clan);
          }
          this.cancelKamiSupportEffect();
          onTimeout();
        }
        this.closeRokirovkaModalSubject.next();
      });
    }, 1000);

    return true;
  }

  cancelKamiSupportEffect(): void {
    if (this.kamiSupportEffect && this.kamiSupportEffect.timerInterval) {
      clearInterval(this.kamiSupportEffect.timerInterval);
    }
    this.kamiSupportEffect = null;
    this.closeRokirovkaModalSubject.next();
  }

  completeKamiSupportEffect(provinceId: string, gameState: any): void {
    if (!this.kamiSupportEffect) return;

    const { cardId, clan } = this.kamiSupportEffect;
    const province = gameState.provinces[provinceId];

    if (province) {
      // Додаємо +2 до захисту (controlTokensFaceUp)
      province.controlTokensFaceUp += 2;

      gameState.roundLog.push(`🔥 Підтримка Камі: у провінції ${province.name} збільшено захист на +2 завдяки божественній благодаті.`);

      // Списуємо картку регіону
      this.useRegionCard(cardId, clan);
    }

    this.cancelKamiSupportEffect();
  }

  /* Карта регіону  ОЧИЩЕННЯ */
  startCleansingEffect(cardId: string, clan: string, onTimeout: () => void): boolean {
    this.cleansingEffect = {
      cardId: cardId,
      clan: clan,
      timer: 10
    };

    if (this.cleansingEffect.timerInterval) {
      clearInterval(this.cleansingEffect.timerInterval);
    }

    this.cleansingEffect.timerInterval = setInterval(() => {
      this.ngZone.run(() => {
        if (this.cleansingEffect && this.cleansingEffect.timer > 0) {
          this.cleansingEffect.timer--;
        } else {
          if (this.cleansingEffect) {
            this.useRegionCard(this.cleansingEffect.cardId, this.cleansingEffect.clan);
          }
          this.cancelCleansingEffect();
          onTimeout();
        }
        this.closeRokirovkaModalSubject.next();
      });
    }, 1000);

    return true;
  }

  cancelCleansingEffect(): void {
    if (this.cleansingEffect && this.cleansingEffect.timerInterval) {
      clearInterval(this.cleansingEffect.timerInterval);
    }
    this.cleansingEffect = null;
    this.closeRokirovkaModalSubject.next();
  }

  completeCleansingEffect(provinceId: string, clan: string, gameState: any): void {
    if (!this.cleansingEffect) return;

    const { cardId } = this.cleansingEffect;
    const province = gameState.provinces[provinceId];

    if (province) {
      // Знімаємо попіл/погром і робимо провінцію підконтрольною гравцю з +2 захисту
      province.hasScorchedEarth = false;
      province.controllingClan = clan as any;
      province.controlTokensFaceUp = (province.controlTokensFaceUp || 0) + 2;

      gameState.roundLog.push(`✨ Очищення: провінцію ${province.name} очищено від погрому. Клан ${clan} встановив там контроль і +2 захисту.`);

      // Списуємо картку регіону
      this.useRegionCard(cardId, clan);
    }

    this.cancelCleansingEffect();
  }

  /* Карта регіону  ВОГНІ ПОВСТАННЯ */
  startFiresOfRebellionEffect(cardId: string, clan: string, onTimeout: () => void): boolean {
    this.firesOfRebellionEffect = {
      cardId: cardId,
      clan: clan,
      timer: 10
    };

    if (this.firesOfRebellionEffect.timerInterval) {
      clearInterval(this.firesOfRebellionEffect.timerInterval);
    }

    this.firesOfRebellionEffect.timerInterval = setInterval(() => {
      this.ngZone.run(() => {
        if (this.firesOfRebellionEffect && this.firesOfRebellionEffect.timer > 0) {
          this.firesOfRebellionEffect.timer--;
        } else {
          if (this.firesOfRebellionEffect) {
            this.useRegionCard(this.firesOfRebellionEffect.cardId, this.firesOfRebellionEffect.clan);
          }
          this.cancelFiresOfRebellionEffect();
          onTimeout();
        }
        this.closeRokirovkaModalSubject.next();
      });
    }, 1000);

    return true;
  }

  cancelFiresOfRebellionEffect(): void {
    if (this.firesOfRebellionEffect && this.firesOfRebellionEffect.timerInterval) {
      clearInterval(this.firesOfRebellionEffect.timerInterval);
    }
    this.firesOfRebellionEffect = null;
    this.closeRokirovkaModalSubject.next();
  }

  completeFiresOfRebellionEffect(provinceId: string, clan: string, gameState: any): void {
    if (!this.firesOfRebellionEffect) return;

    const { cardId } = this.firesOfRebellionEffect;
    const province = gameState.provinces[provinceId];

    if (province) {
      // Знімаємо жетон миру
      province.hasPeaceToken = false;

      // Якщо провінція підконтрольна гравцю, додаємо 2 жетони захисту
      if (province.controllingClan === clan) {
        province.controlTokensFaceUp = (province.controlTokensFaceUp || 0) + 2;
        gameState.roundLog.push(`🔥 Вогні повстання: з провінції ${province.name} знято мир. Клан ${clan} контролює її, тому додано +2 захисту.`);
      } else {
        gameState.roundLog.push(`🔥 Вогні повстання: з провінції ${province.name} знято мир.`);
      }

      // Списуємо картку регіону
      this.useRegionCard(cardId, clan);
    }

    this.cancelFiresOfRebellionEffect();
  }

  /* Карта регіону  ШПИГУНСЬКА МЕРЕЖА */
  startSpyNetworkEffect(cardId: string, clan: string, onTimeout: () => void): boolean {
    this.spyNetworkEffect = {
      cardId: cardId,
      clan: clan,
      step: 'select_target_clan',
      targetClan: null,
      timer: 10
    };

    if (this.spyNetworkEffect.timerInterval) {
      clearInterval(this.spyNetworkEffect.timerInterval);
    }

    this.spyNetworkEffect.timerInterval = setInterval(() => {
      this.ngZone.run(() => {
        if (this.spyNetworkEffect && this.spyNetworkEffect.timer > 0) {
          this.spyNetworkEffect.timer--;
        } else {
          if (this.spyNetworkEffect) {
            this.useRegionCard(this.spyNetworkEffect.cardId, this.spyNetworkEffect.clan);
          }
          this.cancelSpyNetworkEffect();
          onTimeout();
        }
        this.closeRokirovkaModalSubject.next();
      });
    }, 1000);

    // Обов'язково повідомляємо підписників про відкриття модалки
    this.closeRokirovkaModalSubject.next();
    return true;
  }

  cancelSpyNetworkEffect(): void {
    if (this.spyNetworkEffect && this.spyNetworkEffect.timerInterval) {
      clearInterval(this.spyNetworkEffect.timerInterval);
    }
    this.spyNetworkEffect = null;
    this.closeRokirovkaModalSubject.next();
  }

  /* Карта регіону  Підкріплення */
  startReinforcementEffect(cardId: string, clan: string, onTimeout: () => void): boolean {
    this.reinforcementEffect = {
      cardId: cardId,
      clan: clan,
      step: 'select_two_from_discard',
      selectedTokens: [],
      timer: 10
    };

    if (this.reinforcementEffect.timerInterval) {
      clearInterval(this.reinforcementEffect.timerInterval);
    }

    this.reinforcementEffect.timerInterval = setInterval(() => {
      this.ngZone.run(() => {
        if (this.reinforcementEffect && this.reinforcementEffect.timer > 0) {
          this.reinforcementEffect.timer--;
        } else {
          if (this.reinforcementEffect) {
            this.useRegionCard(this.reinforcementEffect.cardId, this.reinforcementEffect.clan);
          }
          this.cancelReinforcementEffect();
          onTimeout();
        }
        this.closeRokirovkaModalSubject.next();
      });
    }, 1000);

    this.closeRokirovkaModalSubject.next();
    return true;
  }

  /**
   * Вибір картки армії зі скиду для Підкріплення (збираємо рівно 2)
   */
  selectReinforcementDiscardToken(token: any, gameState: any): void {
    if (!this.reinforcementEffect) return;

    // Перевіряємо, чи ця карта вже не була обрана
    if (this.reinforcementEffect.selectedTokens.some((t: any) => t.id === token.id)) return;

    this.reinforcementEffect.selectedTokens.push(token);

    // Якщо вибрали рівно 2 карти
    if (this.reinforcementEffect.selectedTokens.length === 2) {
      const clan = this.reinforcementEffect.clan;
      const player = gameState.players[clan];
      if (!player) return;

      // 1. Видаляємо обидві карти зі скиду і додаємо в активну руку з унікальним прапорцем підсвічування
      this.reinforcementEffect.selectedTokens.forEach(t => {
        player.discardPile = player.discardPile.filter((item: any) => item.id !== t.id);
        player.activeHandTokens.push({ ...t, isReinforcementAdded: true });
      });

      // 2. Списуємо картку регіону
      this.useRegionCard(this.reinforcementEffect.cardId, clan);

      // 3. Закриваємо модалку скиду і даємо сигнал відкрити ширму
      this.cancelReinforcementEffect();
    }
  }

  /**
   * Завершення Підкріплення (коли гравець у ширмі вибрав 2 карти і куди їх діти: discard / reserve)
   */
  completeReinforcementEffect(chosenTokens: any[], action: 'discard' | 'reserve', gameState: any, targetClan?: string): void {
    // Визначаємо клан (або з переданого параметра, або з поточного ефекту, або з активного гравця)
    const clan = targetClan || (this.reinforcementEffect ? this.reinforcementEffect.clan : null) || gameState.firstPlayerClan;
    const player = gameState.players[clan];
    
    if (!player || !chosenTokens || chosenTokens.length !== 2) {
      console.error('Помилка виконання Підкріплення: не знайдено гравця або обрано не 2 карти.');
      return;
    }

    chosenTokens.forEach(tokenToProcess => {
      // 1. Видаляємо карту з активної руки (ширми)
      player.activeHandTokens = player.activeHandTokens.filter((t: any) => t.id !== tokenToProcess.id);

      // Очищаємо службові мітки
      delete tokenToProcess.isReinforcementAdded;
      delete tokenToProcess.isNewlyAdded;

      // 2. Переносимо відповідно до вибору гравця
      if (action === 'discard') {
        if (!player.discardPile) player.discardPile = [];
        player.discardPile.push(tokenToProcess);
      } else if (action === 'reserve') {
        if (!player.deck) player.deck= [];
        player.deck.push(tokenToProcess);
      }
    });

    // 3. Очищаємо службовий прапорець у решти карт у ширмі
    player.activeHandTokens.forEach((t: any) => {
      delete t.isReinforcementAdded;
    });

    gameState.roundLog.push(`🦄 Клан ${clan} завершив «Підкріплення»: обрані карти перенесено у ${action === 'discard' ? 'скид' : 'запас'}.`);
    
    // Завершуємо та повністю очищаємо ефект регіону
    this.cancelReinforcementEffect();
  }

  cancelReinforcementEffect(): void {
    if (this.reinforcementEffect && this.reinforcementEffect.timerInterval) {
      clearInterval(this.reinforcementEffect.timerInterval);
    }
    this.reinforcementEffect = null;
    this.closeRokirovkaModalSubject.next();
  }

  /* Карта регіону Культурний обмін */
  /* Карта регіону: КУЛЬТУРНИЙ ОБМІН (Єдиноріг) */
  startCulturalExchangeEffect(cardId: string, clan: string, onTimeout: () => void): boolean {
    this.culturalExchangeEffect = {
      cardId: cardId,
      clan: clan,
      step: 'select_own_province',
      timer: 10
    };

    if (this.culturalExchangeEffect.timerInterval) {
      clearInterval(this.culturalExchangeEffect.timerInterval);
    }

    this.culturalExchangeEffect.timerInterval = setInterval(() => {
      this.ngZone.run(() => {
        if (this.culturalExchangeEffect && this.culturalExchangeEffect.timer > 0) {
          this.culturalExchangeEffect.timer--;
        } else {
          if (this.culturalExchangeEffect) {
            this.useRegionCard(this.culturalExchangeEffect.cardId, this.culturalExchangeEffect.clan);
          }
          this.cancelCulturalExchangeEffect();
          onTimeout();
        }
        this.closeRokirovkaModalSubject.next();
      });
    }, 1000);

    return true;
  }

  cancelCulturalExchangeEffect(): void {
    if (this.culturalExchangeEffect && this.culturalExchangeEffect.timerInterval) {
      clearInterval(this.culturalExchangeEffect.timerInterval);
    }
    this.culturalExchangeEffect = null;
    this.closeRokirovkaModalSubject.next();
  }

  /**
   * Завершення Культурного обміну (обмін жетонами контролю та власністю між двома провінціями)
   */
  completeCulturalExchangeEffect(enemyProvinceId: string, gameState: any): void {
    if (!this.culturalExchangeEffect || !this.culturalExchangeEffect.ownProvinceId) return;

    const { cardId, clan, ownProvinceId } = this.culturalExchangeEffect;
    const ownProv = gameState.provinces[ownProvinceId];
    const enemyProv = gameState.provinces[enemyProvinceId];

    if (ownProv && enemyProv) {
      const tempControlTokens = ownProv.controlTokensFaceUp || 0;
      const tempClan = ownProv.controllingClan;
      const ownWasCapital = Boolean(ownProv.isCapital);
      const ownRegionId = ownProv.regionId || '';

      const enemyControlTokens = enemyProv.controlTokensFaceUp || 0;
      const enemyClan = enemyProv.controllingClan;
      const enemyWasCapital = Boolean(enemyProv.isCapital);
      const enemyRegionId = enemyProv.regionId || '';

      ownProv.controlTokensFaceUp = enemyControlTokens;
      ownProv.controllingClan = enemyClan;
      ownProv.baseDefense = enemyWasCapital ? 2 : (enemyRegionId.toLowerCase().includes('shadowlands') || enemyRegionId.includes('Тіньових Земель') ? 1 : 0);

      enemyProv.controlTokensFaceUp = tempControlTokens;
      enemyProv.controllingClan = tempClan;
      enemyProv.baseDefense = ownWasCapital ? 2 : (ownRegionId.toLowerCase().includes('shadowlands') || ownRegionId.includes('Тіньових Земель') ? 1 : 0);

      gameState.roundLog.push(`🦄 Культурний обмін: клан ${clan} помінявся володінням та жетонами контролю між провінціями ${ownProv.name} та ${enemyProv.name}!`);

      this.useRegionCard(cardId, clan);
    }

    this.cancelCulturalExchangeEffect();
  }

  /*Карта регіону "Воскресіння мертвих (Південні Тіньові Землі) */
  /* Карта регіону: ВОСКРЕСІННЯ МЕРТВИХ (Південні Тіньові Землі) */
  startResurrectionEffect(cardId: string, clan: string, onTimeout: () => void): boolean {
    this.resurrectionEffect = {
      cardId: cardId,
      clan: clan,
      step: 'select_province_for_sacrifice',
      timer: 10
    };

    if (this.resurrectionEffect.timerInterval) {
      clearInterval(this.resurrectionEffect.timerInterval);
    }

    this.resurrectionEffect.timerInterval = setInterval(() => {
      this.ngZone.run(() => {
        if (this.resurrectionEffect && this.resurrectionEffect.timer > 0) {
          this.resurrectionEffect.timer--;
        } else {
          if (this.resurrectionEffect) {
            this.useRegionCard(this.resurrectionEffect.cardId, this.resurrectionEffect.clan);
          }
          this.cancelResurrectionEffect();
          onTimeout();
        }
        this.closeRokirovkaModalSubject.next();
      });
    }, 1000);

    return true;
  }

  cancelResurrectionEffect(): void {
    if (this.resurrectionEffect && this.resurrectionEffect.timerInterval) {
      clearInterval(this.resurrectionEffect.timerInterval);
    }
    this.resurrectionEffect = null;
    this.closeRokirovkaModalSubject.next();
  }

  /**
   * Крок 1: Жертвуємо жетон контролю з провінції і переходимо до вибору карти зі скиду
   */
  sacrificeTokenForResurrection(provinceId: string, gameState: any): void {
    if (!this.resurrectionEffect) return;

    const province = gameState.provinces[provinceId];
    if (!province) return;

    // Визначаємо вартість пожертви: для Краба — 2, для інших — 1
    const sacrificeCost = province.controllingClan === 'Crab' ? 2 : 1;

    // Перевіряємо, чи достатньо жетонів на провінції для пожертви
    const currentTokens = province.controlTokensFaceUp || 0;
    if (currentTokens < sacrificeCost) {
      return; // Жетонів замало для пожертви
    }

    // Віднімаємо жетони захисту
    province.controlTokensFaceUp -= sacrificeCost;

    // Якщо після зняття жетонів додатковий захист став 0 або менше, провінція стає нейтральною
    if (province.controlTokensFaceUp <= 0) {
      province.controlTokensFaceUp = 0;
      province.controllingClan = 'Neutral';
      // Скидаємо базовий захист до дефолтного (якщо це була не столиця)
      if (!province.isCapital) {
        province.baseDefense = province.regionId?.includes('shadowlands') ? 1 : 0;
      }
    }

    this.resurrectionEffect.sacrificedProvinceId = provinceId;
    this.resurrectionEffect.step = 'select_card_from_discard';

    gameState.roundLog.push(`💀 Воскресіння мертвих: з провінції ${province.name} знято ${sacrificeCost} жетон(и) контролю для ритуалу.`);
    
    // Закриваємо модалку мапи та відкриваємо вибір зі скиду
    this.closeRokirovkaModalSubject.next();
  }

  /**
   * Крок 2: Вибір картки атаки зі скиду та перенесення її в активну руку
   */
  selectCardFromDiscardForResurrection(token: any, gameState: any, gameStateService: any): void {
    if (!this.resurrectionEffect) return;

    const clan = this.resurrectionEffect.clan;
    const player = gameState.players[clan];
    if (!player) return;

    // 1. Видаляємо картку зі скиду
    player.discardPile = player.discardPile.filter((t: any) => t.id !== token.id);

    // 2. Робимо цю карту поточною вибраною картою для розміщення (як через gameStateService.setSelectedToken)
    // Зберігаємо її початкову силу, якщо потрібно
    const resurrectionCard = { ...token, isResurrected: true };
    gameStateService.setSelectedToken(resurrectionCard);

    // 3. Списуємо картку регіону
    this.useRegionCard(this.resurrectionEffect.cardId, clan);

    gameState.roundLog.push(`💀 Воскресіння мертвих: карту ${token.type} забрано зі скиду. Оберіть провінцію на мапі для її розміщення.`);

    // 4. Повністю закриваємо ефект Воскресіння
    this.cancelResurrectionEffect();
  }

  /* Карта регіону: ВЛАДА ЖАХУ (Південні Тіньові Землі) */
  startTerrorRuleEffect(cardId: string, clan: string, onTimeout: () => void): boolean {
    this.terrorRuleEffect = {
      cardId: cardId,
      clan: clan,
      step: 'select_province_for_sacrifice',
      removedCount: 0,
      timer: 10
    };

    if (this.terrorRuleEffect.timerInterval) {
      clearInterval(this.terrorRuleEffect.timerInterval);
    }

    this.terrorRuleEffect.timerInterval = setInterval(() => {
      this.ngZone.run(() => {
        if (this.terrorRuleEffect && this.terrorRuleEffect.timer > 0) {
          this.terrorRuleEffect.timer--;
        } else {
          if (this.terrorRuleEffect) {
            this.useRegionCard(this.terrorRuleEffect.cardId, this.terrorRuleEffect.clan);
          }
          this.cancelTerrorRuleEffect();
          onTimeout();
        }
        this.closeRokirovkaModalSubject.next();
      });
    }, 1000);

    return true;
  }

  cancelTerrorRuleEffect(): void {
    if (this.terrorRuleEffect && this.terrorRuleEffect.timerInterval) {
      clearInterval(this.terrorRuleEffect.timerInterval);
    }
    this.terrorRuleEffect = null;
    this.closeRokirovkaModalSubject.next();
  }

  /**
   * Крок 1: Жертвуємо жетон контролю з провінції (враховуючи специфіку Краба)
   */
  sacrificeTokenForTerrorRule(provinceId: string, gameState: any): void {
    if (!this.terrorRuleEffect) return;

    const province = gameState.provinces[provinceId];
    if (!province) return;

    const sacrificeCost = province.controllingClan === 'Crab' ? 2 : 1;
    const currentTokens = province.controlTokensFaceUp || 0;
    if (currentTokens < sacrificeCost) return;

    province.controlTokensFaceUp -= sacrificeCost;

    if (province.controlTokensFaceUp <= 0) {
      province.controlTokensFaceUp = 0;
      province.controllingClan = 'Neutral';
      if (!province.isCapital) {
        province.baseDefense = province.regionId?.includes('shadowlands') ? 1 : 0;
      }
    }

    // Переходимо до кроку видалення спеціальних жетонів
    this.terrorRuleEffect.step = 'remove_special_tokens';
    gameState.roundLog.push(`👹 Влада жаху: з провінції ${province.name} знято жетон контролю. Тепер ви можете прибрати до 2 спеціальних жетонів з мапи (або завершити дію).`);
    
    this.closeRokirovkaModalSubject.next();
  }

  /**
   * Крок 2: Видалення спеціального жетона з обраної провінції
   */
  removeSpecialTokenFromProvince(provinceId: string, gameState: any): void {
  if (!this.terrorRuleEffect || this.terrorRuleEffect.step !== 'remove_special_tokens') return;

  const province = gameState.provinces[provinceId];
  if (!province) return;

  if (!this.hasProvinceSpecialTokens(province)) {
    return;
  }

  let removedSomething = false;

  if (province.hasPeaceToken) {
    province.hasPeaceToken = false;
    removedSomething = true;
  } else if (province.hasScorchedEarth) {
    province.hasScorchedEarth = false;
    removedSomething = true;
  } else if (province.hasShrine) {
    province.hasShrine = false;
    removedSomething = true;
  } else if (province.hasGlory) {
    province.hasGlory = false;
    removedSomething = true;
  } else if (province.hasHarbor) {
    province.hasHarbor = false;
    province.isCoastal = false; 
    removedSomething = true;
  } else if (province.hasBushido) {
    province.hasBushido = false;
    if (province.originalHonorFlowers !== undefined) {
      province.honorFlowers = province.originalHonorFlowers;
      delete province.originalHonorFlowers;
    }
    removedSomething = true;
  }

  if (removedSomething) {
    this.terrorRuleEffect.removedCount++;
    gameState.roundLog.push(`👹 Влада жаху: з провінції ${province.name} прибрано спеціальний жетон (${this.terrorRuleEffect.removedCount}/2).`);

    if (this.terrorRuleEffect.removedCount >= 2) {
      this.useRegionCard(this.terrorRuleEffect.cardId, this.terrorRuleEffect.clan);
      this.cancelTerrorRuleEffect();
    }
  }

  this.closeRokirovkaModalSubject.next();
}
  hasProvinceSpecialTokens(province: any): boolean {
  if (!province) return false;
  return Boolean(
    province.hasPeaceToken ||
    province.hasScorchedEarth ||
    province.hasShrine ||
    province.hasGlory ||
    province.hasHarbor ||
    province.hasBushido
    );
  }

  /* Карта регіону Вбивство слабких (Північні Тіньові Землі) */
  startMurderOfWeakEffect(cardId: string, clan: string, onTimeout: () => void): boolean {
    this.murderOfWeakEffect = {
      cardId: cardId,
      clan: clan,
      step: 'select_card_from_hand',
      removedCount: 0,
      timer: 10
    };

    if (this.murderOfWeakEffect.timerInterval) {
      clearInterval(this.murderOfWeakEffect.timerInterval);
    }

    this.murderOfWeakEffect.timerInterval = setInterval(() => {
      this.ngZone.run(() => {
        if (this.murderOfWeakEffect && this.murderOfWeakEffect.timer > 0) {
          this.murderOfWeakEffect.timer--;
        } else {
          if (this.murderOfWeakEffect) {
            this.useRegionCard(this.murderOfWeakEffect.cardId, this.murderOfWeakEffect.clan);
          }
          this.cancelMurderOfWeakEffect();
          onTimeout();
        }
        this.closeRokirovkaModalSubject.next();
      });
    }, 1000);

    return true;
  }

  cancelMurderOfWeakEffect(): void {
    if (this.murderOfWeakEffect && this.murderOfWeakEffect.timerInterval) {
      clearInterval(this.murderOfWeakEffect.timerInterval);
    }
    this.murderOfWeakEffect = null;
    this.closeRokirovkaModalSubject.next();
  }

  /**
   * Крок 1: Скидаємо карту битви з активу (ширми) у скид і блокуємо розміщення атак на цей хід
   */
  discardCardForMurderOfWeak(tokenToDiscard: any, gameState: any): void {
    if (!this.murderOfWeakEffect) return;

    const clan = this.murderOfWeakEffect.clan;
    const player = gameState.players[clan];
    if (!player) return;

    // 1. Видаляємо карту з активної руки (ширми)
    player.activeHandTokens = player.activeHandTokens.filter((t: any) => t.id !== tokenToDiscard.id);

    // 2. Додаємо її у скид
    if (!player.discardPile) player.discardPile = [];
    player.discardPile.push(tokenToDiscard);

    // 3. Встановлюємо прапорець заборони розміщення карт атаки в цьому ході
    player.cantPlaceAttackCardsThisTurn = true;

    // Переходимо до кроку вибору 2 ворожих наметів на мапі
    this.murderOfWeakEffect.step = 'remove_enemy_tents';
    gameState.roundLog.push(`🗡️ Вбивство слабких: клан ${clan} скинув картку битви. Карты атаки заблоковано в цьому ході. Оберіть до 2 ворожих наметів на мапі для знищення.`);

    this.closeRokirovkaModalSubject.next();
  }

  /**
   * Крок 2: Знищення ворожого намету на провінції
   */
  removeEnemyTentForMurderOfWeak(provinceId: string, gameState: any): void {
    if (!this.murderOfWeakEffect || this.murderOfWeakEffect.step !== 'remove_enemy_tents') return;

    const province = gameState.provinces[provinceId];
    if (!province || !province.placedTokens) return;

    // Знаходимо ворожий намет (не нашого клану)
    const enemyTokenIndex = province.placedTokens.findIndex((t: any) => t.clan !== this.murderOfWeakEffect?.clan);
    if (enemyTokenIndex === -1) return;

    const [removedToken] = province.placedTokens.splice(enemyTokenIndex, 1);
    
    // Відправляємо ворожий намет у скид його власника
    const ownerPlayer = gameState.players[removedToken.clan];
    if (ownerPlayer) {
      if (!ownerPlayer.discardPile) ownerPlayer.discardPile = [];
      ownerPlayer.discardPile.push(removedToken);
    }

    this.murderOfWeakEffect.removedCount++;
    gameState.roundLog.push(`🗡️ Вбивство слабких: знищено ворожий намет клану ${removedToken.clan} у провінції ${province.name} (${this.murderOfWeakEffect.removedCount}/2).`);

    // Якщо прибрали 2 намети або на мапі більше немає доступних ворожих наметів — завершуємо ефект
    if (this.murderOfWeakEffect.removedCount >= 2) {
      this.useRegionCard(this.murderOfWeakEffect.cardId, this.murderOfWeakEffect.clan);
      this.cancelMurderOfWeakEffect();
    }

    this.closeRokirovkaModalSubject.next();
  }

  /*Карта регіону Договір з дияволом */
 startDevilContractEffect(cardId: string, clan: string, onTimeout: () => void): boolean {
    this.devilContractEffect = {
      cardId: cardId,
      clan: clan,
      step: 'select_province_for_sacrifice',
      selectedTentsToReveal: [],
      revealedTents: [],
      timer: 15
    };

    if (this.devilContractEffect.timerInterval) {
      clearInterval(this.devilContractEffect.timerInterval);
    }

    this.devilContractEffect.timerInterval = setInterval(() => {
      this.ngZone.run(() => {
        if (this.devilContractEffect && this.devilContractEffect.timer > 0) {
          this.devilContractEffect.timer--;
        } else {
          if (this.devilContractEffect) {
            this.useRegionCard(this.devilContractEffect.cardId, this.devilContractEffect.clan);
          }
          this.cancelDevilContractEffect();
          onTimeout();
        }
        this.closeRokirovkaModalSubject.next();
      });
    }, 1000);

    return true;
  }

  cancelDevilContractEffect(): void {
    if (this.devilContractEffect && this.devilContractEffect.timerInterval) {
      clearInterval(this.devilContractEffect.timerInterval);
    }
    this.devilContractEffect = null;
    this.closeRokirovkaModalSubject.next();
  }

  /**
   * Крок 1: Жертвуємо жетон контролю з власної провінції (не тіньові землі)
   */
  sacrificeTokenForDevilContract(provinceId: string, gameState: any): void {
    if (!this.devilContractEffect || this.devilContractEffect.step !== 'select_province_for_sacrifice') return;

    const province = gameState.provinces[provinceId];
    if (!province) return;

    const sacrificeCost = province.controllingClan === 'Crab' ? 2 : 1;
    if ((province.controlTokensFaceUp || 0) < sacrificeCost) return;

    // Знімаємо жетон контролю
    province.controlTokensFaceUp -= sacrificeCost;
    if (province.controlTokensFaceUp <= 0) {
      province.controlTokensFaceUp = 0;
      province.controllingClan = 'Neutral';
      if (!province.isCapital) {
        province.baseDefense = 0;
      }
    }

    // Переходимо до кроку ручного вибору 4 ворожих наметів
    this.devilContractEffect.step = 'select_4_enemy_tents';
    gameState.roundLog.push(`📜 Контракт з дияволом: з провінції ${province.name} знято жетон контролю. Тепер виберіть 4 ворожі намети на мапі.`);
    this.closeRokirovkaModalSubject.next();
  }

  /**
   * Крок 2: Гравець клікає на ворожі намети по одному (до 4 штук)
   */
  selectTentToRevealForDevilContract(provinceId: string, tokenIndex: number, gameState: any): void {
    if (!this.devilContractEffect || this.devilContractEffect.step !== 'select_4_enemy_tents') return;

    const province = gameState.provinces[provinceId];
    if (!province || !province.placedTokens) return;

    const token = province.placedTokens[tokenIndex];
    if (!token || token.clan === this.devilContractEffect.clan) return;

    // Перевіряємо, чи цей намет ще не був обраний
    const alreadySelected = this.devilContractEffect.selectedTentsToReveal.some(
      t => t.provinceId === provinceId && t.tokenIndex === tokenIndex
    );
    if (alreadySelected) return;

    // Додаємо до списку вибраних для розкриття
    this.devilContractEffect.selectedTentsToReveal.push({
      provinceId,
      tokenIndex,
      token
    });

    // Якщо набрали рівно 4 намети — відкриваємо їх і переходимо до фінального вибору
    if (this.devilContractEffect.selectedTentsToReveal.length === 4) {
      this.devilContractEffect.selectedTentsToReveal.forEach(item => {
        const prov = gameState.provinces[item.provinceId];
        if (prov && prov.placedTokens[item.tokenIndex]) {
          prov.placedTokens[item.tokenIndex].isFaceUp = true;
        }
      });

      this.devilContractEffect.revealedTents = [...this.devilContractEffect.selectedTentsToReveal];
      this.devilContractEffect.step = 'select_tent_to_destroy';
      gameState.roundLog.push(`📜 Контракт з дияволом: обрано та відкрито 4 ворожі намети. Оберіть один для знищення.`);
    }

    this.closeRokirovkaModalSubject.next();
  }

  /**
   * Крок 3: Гравець обирає один із 4 розкритих наметів для відправки у скид
   */
  destroySelectedRevealedTent(provinceId: string, tokenIndex: number, gameState: any): void {
    if (!this.devilContractEffect || this.devilContractEffect.step !== 'select_tent_to_destroy') return;

    // Перевіряємо, чи клікнутий намет входить до числа 4 розкритих
    const targetItem = this.devilContractEffect.revealedTents.find(
      t => t.provinceId === provinceId && t.tokenIndex === tokenIndex
    );
    if (!targetItem) return;

    const province = gameState.provinces[provinceId];
    if (!province || !province.placedTokens) return;

    const tokenToRemove = province.placedTokens[tokenIndex];
    if (!tokenToRemove) return;

    // Видаляємо загін з провінції та відправляємо у скид власника
    province.placedTokens.splice(tokenIndex, 1);

    const ownerPlayer = gameState.players[tokenToRemove.clan];
    if (ownerPlayer) {
      if (!ownerPlayer.discardPile) ownerPlayer.discardPile = [];
      ownerPlayer.discardPile.push(tokenToRemove);
    }

    gameState.roundLog.push(`📜 Контракт з дияволом: знищено загін клану ${tokenToRemove.clan} у провінції ${province.name} та відправлено у скид.`);

    // Завершуємо роботу карти
    this.useRegionCard(this.devilContractEffect.cardId, this.devilContractEffect.clan);
    this.cancelDevilContractEffect();
  }

  /* Піратські набіги  Острови Шовкових Шляхів */
  startPirateRaidsEffect(cardId: string, clan: string, onTimeout: () => void): boolean {
    this.pirateRaidsEffect = {
      cardId: cardId,
      clan: clan,
      step: 'select_target_province',
      timer: 10
    };

    if (this.pirateRaidsEffect.timerInterval) {
      clearInterval(this.pirateRaidsEffect.timerInterval);
    }

    this.pirateRaidsEffect.timerInterval = setInterval(() => {
      this.ngZone.run(() => {
        if (this.pirateRaidsEffect && this.pirateRaidsEffect.timer > 0) {
          this.pirateRaidsEffect.timer--;
        } else {
          if (this.pirateRaidsEffect) {
            this.useRegionCard(this.pirateRaidsEffect.cardId, this.pirateRaidsEffect.clan);
          }
          this.cancelPirateRaidsEffect();
          onTimeout();
        }
        this.closeRokirovkaModalSubject.next();
      });
    }, 1000);

    return true;
  }

  cancelPirateRaidsEffect(): void {
    if (this.pirateRaidsEffect && this.pirateRaidsEffect.timerInterval) {
      clearInterval(this.pirateRaidsEffect.timerInterval);
    }
    this.pirateRaidsEffect = null;
    this.closeRokirovkaModalSubject.next();
  }

  /**
   * Крок 1: Спалюємо обрану провінцію (ставить жетон випаленої землі та робить нейтральною)
   */
  executePirateRaidsScorch(provinceId: string, gameState: any): void {
    if (!this.pirateRaidsEffect || this.pirateRaidsEffect.step !== 'select_target_province') return;

    const province = gameState.provinces[provinceId];
    if (!province) return;

    const clan = this.pirateRaidsEffect.clan;
    const wasPlayerOwned = (province.controllingClan === clan);

    // Перетворюємо провінцію на випалену землю
    province.hasScorchedEarth = true;
    province.controllingClan = 'Neutral';
    province.controlTokensFaceUp = 0;
    province.placedTokens = [];
    province.hasPeaceToken = false;
    province.hasShrine = false;
    province.hasGlory = false;

    gameState.roundLog.push(`🏴‍☠️ Піратські набіги: провінцію ${province.name} спалено (жетон випаленої землі).`);

    // Якщо провінція належала гравцю, переводимо ефект на крок вибору іншої власної провінції для +3 контролю
    if (wasPlayerOwned) {
      this.pirateRaidsEffect.step = 'select_province_for_bonus';
      this.pirateRaidsEffect.scorchedProvinceId = provinceId;
      gameState.roundLog.push(`🏴‍☠️ Оскільки провінція була вашою, оберіть іншу свою провінцію для отримання +3 жетонів контролю.`);
    } else {
      // Якщо чужа/нейтральна — ефект одразу завершено
      this.useRegionCard(this.pirateRaidsEffect.cardId, clan);
      this.cancelPirateRaidsEffect();
    }

    this.closeRokirovkaModalSubject.next();
  }

  /**
   * Крок 2: Додавання +3 жетонів контролю в іншу власну провінцію
   */
  executePirateRaidsBonus(provinceId: string, gameState: any): void {
    if (!this.pirateRaidsEffect || this.pirateRaidsEffect.step !== 'select_province_for_bonus') return;

    const province = gameState.provinces[provinceId];
    if (!province || province.controllingClan !== this.pirateRaidsEffect.clan) return;

    const clan = this.pirateRaidsEffect.clan;
    
    // Клан Краба отримує +2 захисту за кожен жетон контролю, інші клани — +1
    const defenseBonusPerToken = (clan === 'Crab') ? 2 : 1;
    const tokensToAdd = 3; 
    const totalDefenseIncrease = tokensToAdd * defenseBonusPerToken; // Для Краба це буде 3 * 2 = 6

    province.controlTokensFaceUp = (province.controlTokensFaceUp || 0) + totalDefenseIncrease;

    gameState.roundLog.push(`🏴‍☠️ Піратські набіги: у провінцію ${province.name} додано 3 жетони контролю (+${totalDefenseIncrease} до захисту для клану ${clan}).`);

    // Списуємо картку регіону та завершуємо ефект
    this.useRegionCard(this.pirateRaidsEffect.cardId, clan);
    this.cancelPirateRaidsEffect();
  }
  /* Карта регіону Процвітання (Острови Шовкових Шляхів) */
  startProsperityEffect(cardId: string, clan: string, onTimeout: () => void): boolean {
    this.prosperityEffect = {
      cardId: cardId,
      clan: clan,
      timer: 10
    };

    if (this.prosperityEffect.timerInterval) {
      clearInterval(this.prosperityEffect.timerInterval);
    }

    this.prosperityEffect.timerInterval = setInterval(() => {
      this.ngZone.run(() => {
        if (this.prosperityEffect && this.prosperityEffect.timer > 0) {
          this.prosperityEffect.timer--;
        } else {
          if (this.prosperityEffect) {
            this.useRegionCard(this.prosperityEffect.cardId, this.prosperityEffect.clan);
          }
          this.cancelProsperityEffect();
          onTimeout();
        }
        this.closeRokirovkaModalSubject.next();
      });
    }, 1000);

    return true;
  }

  cancelProsperityEffect(): void {
    if (this.prosperityEffect && this.prosperityEffect.timerInterval) {
      clearInterval(this.prosperityEffect.timerInterval);
    }
    this.prosperityEffect = null;
    this.closeRokirovkaModalSubject.next();
  }

  /**
   * Завершення ефекту "Процвітання": додавання +2 очок честі до обраної провінції
   */
  completeProsperityEffect(provinceId: string, gameState: any): void {
    if (!this.prosperityEffect) return;

    const { cardId, clan } = this.prosperityEffect;
    const province = gameState.provinces[provinceId];

    if (province) {
      province.honorFlowers = (province.honorFlowers || 0) + 2;

      gameState.roundLog.push(`🌸 Процвітання: у провінцію ${province.name} додано +2 бонуси честі.`);

      // Списуємо картку регіону
      this.useRegionCard(cardId, clan);
    }

    this.cancelProsperityEffect();
  }

  /*Карта регіону НАРОДНЕ ОПОЛЧЕННЯ */
  startMilitiaEffect(cardId: string, clan: string, onTimeout: () => void): boolean {
    this.militiaEffect = {
      cardId: cardId,
      clan: clan,
      selectedProvinceIds: [],
      timer: 10
    };

    if (this.militiaEffect.timerInterval) {
      clearInterval(this.militiaEffect.timerInterval);
    }

    this.militiaEffect.timerInterval = setInterval(() => {
      this.ngZone.run(() => {
        if (this.militiaEffect && this.militiaEffect.timer > 0) {
          this.militiaEffect.timer--;
        } else {
          if (this.militiaEffect) {
            this.useRegionCard(this.militiaEffect.cardId, this.militiaEffect.clan);
          }
          this.cancelMilitiaEffect();
          onTimeout();
        }
        this.closeRokirovkaModalSubject.next();
      });
    }, 1000);

    return true;
  }

  cancelMilitiaEffect(): void {
    if (this.militiaEffect && this.militiaEffect.timerInterval) {
      clearInterval(this.militiaEffect.timerInterval);
    }
    this.militiaEffect = null;
    this.closeRokirovkaModalSubject.next();
  }

  /**
   * Клік по провінції під час ефекту "Народне ополчення" (вибір 2 провінцій поспіль)
   */
  selectProvinceForMilitia(provinceId: string, gameState: any): void {
    if (!this.militiaEffect) return;

    // Перевіряємо, чи вже не була обрана ця провінція
    if (this.militiaEffect.selectedProvinceIds.includes(provinceId)) return;

    const province = gameState.provinces[provinceId];
    if (!province) return;

    // Збільшуємо базовий захист на +1
    province.baseDefense = (province.baseDefense || 0) + 1;
    this.militiaEffect.selectedProvinceIds.push(provinceId);

    gameState.roundLog.push(`🛡️ Народне ополчення: базовий захист провінції ${province.name} збільшено на +1.`);

    // Якщо обрано рівно 2 провінції — завершуємо роботу карти
    if (this.militiaEffect.selectedProvinceIds.length === 2) {
      this.useRegionCard(this.militiaEffect.cardId, this.militiaEffect.clan);
      this.cancelMilitiaEffect();
    }

    this.closeRokirovkaModalSubject.next();
  }

  /* БАГАТИЙ ВРОЖАЙ */
  startBountifulHarvestEffect(cardId: string, clan: string, onTimeout: () => void): boolean {
    this.bountifulHarvestEffect = {
      cardId: cardId,
      clan: clan,
      timer: 10
    };

    if (this.bountifulHarvestEffect.timerInterval) {
      clearInterval(this.bountifulHarvestEffect.timerInterval);
    }

    this.bountifulHarvestEffect.timerInterval = setInterval(() => {
      this.ngZone.run(() => {
        if (this.bountifulHarvestEffect && this.bountifulHarvestEffect.timer > 0) {
          this.bountifulHarvestEffect.timer--;
        } else {
          if (this.bountifulHarvestEffect) {
            this.useRegionCard(this.bountifulHarvestEffect.cardId, this.bountifulHarvestEffect.clan);
          }
          this.cancelBountifulHarvestEffect();
          onTimeout();
        }
        this.closeRokirovkaModalSubject.next();
      });
    }, 1000);

    return true;
  }

  cancelBountifulHarvestEffect(): void {
    if (this.bountifulHarvestEffect && this.bountifulHarvestEffect.timerInterval) {
      clearInterval(this.bountifulHarvestEffect.timerInterval);
    }
    this.bountifulHarvestEffect = null;
    this.closeRokirovkaModalSubject.next();
  }

  /**
   * Завершення ефекту "Багатий Врожай": додавання 2 жетонів контролю у власній провінції
   */
  completeBountifulHarvestEffect(provinceId: string, gameState: any): void {
    if (!this.bountifulHarvestEffect) return;

    const { cardId, clan } = this.bountifulHarvestEffect;
    const province = gameState.provinces[provinceId];

    if (province && province.controllingClan === clan) {
      // Клан Краба отримує +2 захисту за кожен жетон контролю, інші клани — +1
      const defenseBonusPerToken = (clan === 'Crab') ? 2 : 1;
      const tokensToAdd = 2;
      const totalDefenseIncrease = tokensToAdd * defenseBonusPerToken;

      province.controlTokensFaceUp = (province.controlTokensFaceUp || 0) + totalDefenseIncrease;

      gameState.roundLog.push(`🌾 Багатий Врожай: у провінцію ${province.name} додано 2 жетони контролю (+${totalDefenseIncrease} до захисту).`);

      // Списуємо картку регіону
      this.useRegionCard(cardId, clan);
    }

    this.cancelBountifulHarvestEffect();
  }


  /* Алгоритм використання карт регіонів для БОТІВ */
  /**
   * Виконує доступні власні карти регіонів для бота вказаного клану
   */
  executeBotRegionCardsForClan(clan: string, gameState: any): boolean {
    if (!gameState || !clan || clan === 'Neutral') return false;

    const ownedCards = this.activeGameRegionCards.filter(
      card =>
        card.status === 'owned' &&
        (card.ownerClan === clan || card.ownerClan?.toLowerCase() === clan.toLowerCase())
    );

    if (ownedCards.length === 0) return false;

    let usedAny = false;

    for (const card of [...ownedCards]) {
      const applied = this.applyBotCardEffect(card, clan, gameState);
      if (applied) {
        this.useRegionCard(card.id, clan);
        usedAny = true;
      }
    }

    return usedAny;
  }

  private applyBotCardEffect(card: RegionCard, clan: string, gameState: any): boolean {
    const provinces: any[] = Object.values(gameState.provinces || {});
    const isShadowlands = (p: any) =>
      p.regionId?.toLowerCase().includes('shadowlands') || p.regionId?.includes('Тіньових Земель');

    const ownProvinces = provinces.filter(p => p.controllingClan === clan && !isShadowlands(p));
    const enemyProvinces = provinces.filter(
      p => p.controllingClan && p.controllingClan !== clan && p.controllingClan !== 'Neutral'
    );
    const nonShadowProvinces = provinces.filter(p => !isShadowlands(p));

    // Нормалізуємо назву/ID на випадок опечаток у title
    const cardKey = card.id || card.title;

    switch (cardKey) {
      case 'scorpion-2':
      case 'Шпіонська мережа':
      case 'Шпíонська мережа':
      case 'Шпигунська мережа': {
        const rivals = Object.keys(gameState.players || {}).filter(
          k => k !== clan && k !== 'Neutral'
        );
        if (rivals.length === 0) return false;
        const targetClan = rivals[0];
        const targetPlayer = gameState.players[targetClan];
        if (targetPlayer) {
          targetPlayer.cantUseBlankThisRound = true;
        }
        gameState.roundLog?.push(
          `🤖🕵️ Бот ${clan} використав «Шпигунську мережу» проти ${targetClan}: пустий жетон заблоковано на раунд.`
        );
        return true;
      }

      case 'Вихід до моря': {
        const target = provinces.find(p => !p.isCoastal && !p.hasHarbor);
        if (!target) return false;
        target.hasHarbor = true;
        gameState.roundLog?.push(`🤖⚓ Бот ${clan} збудував порт у провінції ${target.name}.`);
        return true;
      }

      case 'Благословенна земля': {
        const target = ownProvinces.find(p => !p.hasShrine);
        if (!target) return false;
        target.hasShrine = true;
        gameState.roundLog?.push(`🤖⛩️ Бот ${clan} звів святиню у провінції ${target.name}.`);
        return true;
      }

      case 'Очищення': {
        const target = provinces.find(p => p.hasScorchedEarth);
        if (!target) return false;
        target.hasScorchedEarth = false;
        target.controlTokensFaceUp = (target.controlTokensFaceUp || 0) + 2;
        gameState.roundLog?.push(`🤖✨ Бот ${clan} очистив ${target.name} та додав +2 до захисту/контролю.`);
        return true;
      }

      case 'Вогні повстання': {
        const target = provinces.find(p => p.hasPeaceToken);
        if (!target) return false;
        target.hasPeaceToken = false;
        if (target.controllingClan === clan) {
          target.controlTokensFaceUp = (target.controlTokensFaceUp || 0) + 2;
        }
        gameState.roundLog?.push(`🤖🔥 Бот ${clan} зняв мир у провінції ${target.name}.`);
        return true;
      }

      case 'Кодекс честі': {
        if (nonShadowProvinces.length < 2) return false;
        nonShadowProvinces[0].honorFlowers = (nonShadowProvinces[0].honorFlowers || 0) + 1;
        nonShadowProvinces[1].honorFlowers = (nonShadowProvinces[1].honorFlowers || 0) + 1;
        gameState.roundLog?.push(
          `🤖📜 Бот ${clan} застосував «Кодекс честі» у ${nonShadowProvinces[0].name} та ${nonShadowProvinces[1].name}.`
        );
        return true;
      }

      case 'Рух до цілі': {
        if (ownProvinces.length === 0) return false;
        const first = ownProvinces[0];
        const second = ownProvinces[1] || ownProvinces[0];
        first.controlTokensFaceUp = (first.controlTokensFaceUp || 0) + 1;
        if (second.id !== first.id) {
          second.controlTokensFaceUp = (second.controlTokensFaceUp || 0) + 1;
        }
        gameState.roundLog?.push(`🤖🎯 Бот ${clan} підсилив контроль через «Рух до цілі».`);
        return true;
      }

      case 'Бусідо': {
        const target = nonShadowProvinces[0];
        if (!target) return false;
        target.honorFlowers = 4;
        gameState.roundLog?.push(`🤖⚔️ Бот ${clan} встановив честь 4 у провінції ${target.name} («Бусідо»).`);
        return true;
      }

      case 'Шляхетна битва': {
        const target = nonShadowProvinces[0];
        if (!target) return false;
        target.hasPeaceToken = false;
        target.hasScorchedEarth = false;
        target.hasGlory = true;
        gameState.roundLog?.push(`🤖🎌 Бот ${clan} розмістив жетон Слави у ${target.name}.`);
        return true;
      }

      case 'Підтримка Камі': {
        const target = nonShadowProvinces[0];
        if (!target) return false;
        target.controlTokensFaceUp = (target.controlTokensFaceUp || 0) + 2;
        gameState.roundLog?.push(`🤖⛩️ Бот ${clan} використав «Підтримку Камі» у ${target.name}.`);
        return true;
      }

      case 'Процвітання': {
        const target = nonShadowProvinces[0];
        if (!target) return false;
        target.honorFlowers = (target.honorFlowers || 0) + 2;
        gameState.roundLog?.push(`🤖🌸 Бот ${clan} додав +2 честі у ${target.name} («Процвітання»).`);
        return true;
      }

      case 'Народне ополчення': {
        if (nonShadowProvinces.length === 0) return false;
        nonShadowProvinces[0].baseDefense = (nonShadowProvinces[0].baseDefense || 0) + 1;
        if (nonShadowProvinces[1]) {
          nonShadowProvinces[1].baseDefense = (nonShadowProvinces[1].baseDefense || 0) + 1;
        }
        gameState.roundLog?.push(`🤖🛡️ Бот ${clan} підсилив базовий захист («Народне ополчення»).`);
        return true;
      }

      case 'Багатий Врожай': {
        const target = ownProvinces[0];
        if (!target) return false;
        target.controlTokensFaceUp = (target.controlTokensFaceUp || 0) + 2;
        gameState.roundLog?.push(`🤖🌾 Бот ${clan} додав +2 жетони контролю у ${target.name}.`);
        return true;
      }

      case 'Рокіровка':
      case 'Підкріплення':
      case 'Воскресіння мертвих': {
        const player = gameState.players?.[clan];
        if (!player || !Array.isArray(player.discardPile) || player.discardPile.length === 0) {
          return false;
        }
        const combatIndex = player.discardPile.findIndex((t: any) =>
          ['Army', 'Navy', 'Shinobi', 'Blessing'].includes(t.type)
        );
        if (combatIndex === -1) return false;
        const [returned] = player.discardPile.splice(combatIndex, 1);
        player.activeHandTokens = player.activeHandTokens || [];
        player.activeHandTokens.push(returned);
        gameState.roundLog?.push(`🤖♻️ Бот ${clan} повернув карту ${returned.type} зі скиду («${card.title}»).`);
        return true;
      }

      default:
        // Для карт зі складними багатоетапними правилами (Дипломатія, Культурний обмін, Влада жаху,
        // Вбивство слабких, Контракт з дияволом, Піратські набіги) безпечно списуємо карту при наявності валідної цілі
        if (enemyProvinces.length > 0 || ownProvinces.length > 0) {
          gameState.roundLog?.push(`🤖🃏 Бот ${clan} активував карту регіону «${card.title}».`);
          return true;
        }
        return false;
    }
  }
}
