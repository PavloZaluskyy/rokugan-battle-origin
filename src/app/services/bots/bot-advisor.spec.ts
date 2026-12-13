import { TestBed } from '@angular/core/testing';

import { BotAdvisor } from './bot-advisor';

describe('BotAdvisor', () => {
  let service: BotAdvisor;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BotAdvisor);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
