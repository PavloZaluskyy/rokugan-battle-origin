import { Component, EventEmitter, Input, OnInit, Output, ChangeDetectorRef, NgZone } from '@angular/core';
import { ClanType } from '../../models/game.model';
@Component({
  selector: 'app-clan-draw-animation',
  standalone: false,
  templateUrl: './clan-draw-animation.html',
  styleUrl: './clan-draw-animation.css',
})
export class ClanDrawAnimation implements OnInit {
@Input() turnOrder: ClanType[] = [];
  @Input() roundNumber: number = 1;
  @Output() animationComplete = new EventEmitter<void>();

  isVisible: boolean = true;
  revealedClans: ClanType[] = [];

  constructor(private cdr: ChangeDetectorRef, private ngZone: NgZone) {}

  ngOnInit(): void {
    // Якщо масив порожній, одразу закриваємо анімацію
    if (!this.turnOrder || this.turnOrder.length === 0) {
      this.isVisible = false;
      this.animationComplete.emit();
      return;
    }
    // Послідовно виводимо кожну карту в потрібному порядку
    this.turnOrder.forEach((clan, index) => {
      setTimeout(() => {
        this.ngZone.run(() => {
          this.revealedClans.push(clan);
          this.cdr.detectChanges(); // Примусово оновлюємо UI для кожної нової карти

          // Коли з'явилася остання карта, чекаємо трохи і закриваємо оверлей
          if (index === this.turnOrder.length - 1) {
            setTimeout(() => {
              this.ngZone.run(() => {
                this.isVisible = false;
                this.cdr.detectChanges();
                this.animationComplete.emit();
              });
            }, 1800); // Час затримки після появи останньої карти перед закриттям
          }
        });
      }, (index + 1) * 500); // Інтервал появи кожної наступної карти (0.5 секунди)
    });
  }
}
