import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TarjetaPrenda } from './tarjeta-prenda';

describe('TarjetaPrenda', () => {
  let component: TarjetaPrenda;
  let fixture: ComponentFixture<TarjetaPrenda>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TarjetaPrenda],
    }).compileComponents();

    fixture = TestBed.createComponent(TarjetaPrenda);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
