import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClanDrawAnimation } from './clan-draw-animation';

describe('ClanDrawAnimation', () => {
  let component: ClanDrawAnimation;
  let fixture: ComponentFixture<ClanDrawAnimation>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ClanDrawAnimation]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ClanDrawAnimation);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
