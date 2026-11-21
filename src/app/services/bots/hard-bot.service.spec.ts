import { TestBed } from '@angular/core/testing';

import { HardBotService } from './hard-bot.service';

describe('HardBotService', () => {
  let service: HardBotService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(HardBotService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
