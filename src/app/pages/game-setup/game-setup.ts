import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ClanType } from '../../models/game.model';
import { GameStateService } from '../../services/game-state.service';


@Component({
  selector: 'app-game-setup',
  standalone: false,
  templateUrl: './game-setup.html',
  styleUrl: './game-setup.css',
})
export class GameSetup implements OnInit {
availableClans: ClanType[] = ['Crab', 'Crane', 'Dragon', 'Lion', 'Phoenix', 'Scorpion', 'Unicorn'];
 
  players: Array<{
    isHuman: boolean;
    name: string;
    clan: ClanType;
    difficulty: 'Easy' | 'Medium' | 'Hard';
  }> = [];

  gameMode: 'honor' | 'territory' = 'honor';
  selectedMap: string = 'Rokugan Classic';
  availableMaps: string[] = ['Rokugan Classic', 'Shadowlands Frontier (Custom)', 'Islands of Silk Roads'];
  playerClan: ClanType = 'Crab';
  constructor(private router: Router, 
    private route: ActivatedRoute,
    private gameStateService: GameStateService,
    private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    // Зчитуємо параметр :clan з маршруту
    this.route.paramMap.subscribe(params => {
      const clanParam = params.get('clan') as ClanType;
      if (clanParam && this.availableClans.includes(clanParam)) {
        this.playerClan = clanParam;
      }
    });
    const firstBotClan = this.availableClans.find(c => c !== this.playerClan) || 'Lion';
    // Ініціалізація: гравець + 1 бот за замовчуванням
    this.players = [
      { isHuman: true, name: '(Ви)', clan: this.playerClan, difficulty: 'Medium' },
      { isHuman: false, name: 'Бот 1', clan: firstBotClan, difficulty: 'Medium' }
    ];
  }

  get startingControlTokens(): number {
    const count = this.players.length;
    if (count <= 2) return 11;
    if (count === 3) return 7;
    if (count === 4) return 5;
    return 4;
  }

  addBot(): void {
    if (this.players.length >= 5) return;
    const unusedClan = this.getUnusedClan();;
    this.players.push({
      isHuman: false,
      name: `Бот ${this.players.length}`,
      clan: unusedClan,
      difficulty: 'Medium'
    });
  }

  removePlayer(index: number): void {
    if (this.players.length <= 2) return; // Мінімум 2 гравці
    this.players.splice(index, 1);
  }

  cycleDifficulty(index: number, direction: number): void {
    const difficulties: ('Easy' | 'Medium' | 'Hard')[] = ['Easy', 'Medium', 'Hard'];
    const current = this.players[index].difficulty;
    const currentIndex = difficulties.indexOf(current);
    let newIndex = (currentIndex + direction) % difficulties.length;
    if (newIndex < 0) newIndex = difficulties.length - 1;
    this.players[index].difficulty = difficulties[newIndex];
  }

  startGameSetup(): void {
    const playerConfigs = this.players.map(p => ({
      clan: p.clan,
      difficulty: p.difficulty
    }));
    // Ініціалізуємо нову гру через сервіс згідно обраних кланів
    this.gameStateService.createNewGame(playerConfigs);
    
    // Перехід до вибору таємної місії
    this.router.navigate(['/select-objective', this.playerClan]);
  }
  // Допоміжний метод, щоб бот не брав той самий клан, що й гравець
  getUnusedClan(): ClanType {
    const takenClans = this.players.map(p => p.clan);
    return this.availableClans.find(c => !takenClans.includes(c)) || 'Lion';
  }
  getAvailableClansForPlayer(currentClan: ClanType): ClanType[] {
    const takenClans = this.players
      .filter(p => p.clan !== currentClan)
      .map(p => p.clan);

    return this.availableClans.filter(clan => !takenClans.includes(clan));
  }

  /**
   * Рандомний генератор ботів: випадкова кількість (від 1 до 4 ботів) 
   * та випадковий розподіл вільних кланів і рівнів складності.
   */
  randomizeBots(): void {
   const humanPlayer = { 
    isHuman: true, 
    name: '(Ви)', 
    clan: this.playerClan, 
    difficulty: 'Medium' as const 
  };

  const randomBotCount = Math.floor(Math.random() * 4) + 1; // Від 1 до 4 ботів

  // Всі клани, окрім клану гравця
  const availableClansForBots = this.availableClans.filter(c => c !== this.playerClan);
  
  // Перемішуємо алгоритмом Фішера-Йейтса
  const shuffledClans = [...availableClansForBots];
  for (let i = shuffledClans.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffledClans[i], shuffledClans[j]] = [shuffledClans[j], shuffledClans[i]];
  }

  const difficulties: ('Easy' | 'Medium' | 'Hard')[] = ['Easy', 'Medium', 'Hard'];
  const newPlayers: any[] = [humanPlayer];

  for (let i = 0; i < randomBotCount; i++) {
    const uniqueClan = shuffledClans[i];
    const randomDifficulty = difficulties[Math.floor(Math.random() * difficulties.length)];

    newPlayers.push({
      isHuman: false,
      name: `Бот ${i + 1}`,
      clan: uniqueClan,
      difficulty: randomDifficulty
    });
  }

  this.players = newPlayers;
  this.cdr.detectChanges();
  }

  // Функція для безпечного оновлення клану при ручному чи випадковому виборі
  onClanChange(player: any, event: Event): void {
    const selectedValue = (event.target as HTMLSelectElement).value as ClanType;
    player.clan = selectedValue;
  }

  // Функція оптимізації для *ngFor, щоб Angular не плутав рядки при оновленні масиву гравців
  trackByIndex(index: number, item: any): number {
    return index;
  }
}
