import { TestBed } from '@angular/core/testing';

import { MediumBotService } from './medium-bot.service';

describe('MediumBotService', () => {
  let service: MediumBotService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MediumBotService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
