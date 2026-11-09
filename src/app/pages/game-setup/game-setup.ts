import { Component, OnInit } from '@angular/core';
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
    private gameStateService: GameStateService) {}

  ngOnInit(): void {
    // Зчитуємо параметр :clan з маршруту
    this.route.paramMap.subscribe(params => {
      const clanParam = params.get('clan') as ClanType;
      if (clanParam && this.availableClans.includes(clanParam)) {
        this.playerClan = clanParam;
      }
    });
    // Ініціалізація: гравець + 1 бот за замовчуванням
    this.players = [
      { isHuman: true, name: '(Ви)', clan: this.playerClan, difficulty: 'Medium' },
      { isHuman: false, name: 'Бот 1 (Lion)', clan: this.getUnusedClan(), difficulty: 'Medium' }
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
    const unusedClan = this.availableClans.find(c => !this.players.some(p => p.clan === c)) || 'Scorpion';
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
    const selectedClans = this.players.map(p => p.clan);
    // Ініціалізуємо нову гру через сервіс згідно обраних кланів
    this.gameStateService.createNewGame(selectedClans);
    
    // Перехід до вибору таємної місії
    this.router.navigate(['/select-objective', this.playerClan]);
  }
  // Допоміжний метод, щоб бот не брав той самий клан, що й гравець
  getUnusedClan(): ClanType {
    return this.availableClans.find(c => c !== this.playerClan) || 'Lion';
  }

}
