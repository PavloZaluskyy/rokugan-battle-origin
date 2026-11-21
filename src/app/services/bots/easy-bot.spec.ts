import { TestBed } from '@angular/core/testing';

import { EasyBot } from './easy-bot';

describe('EasyBot', () => {
  let service: EasyBot;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(EasyBot);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
