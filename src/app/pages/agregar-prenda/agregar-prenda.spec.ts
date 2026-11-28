import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AgregarPrenda } from './agregar-prenda';

describe('AgregarPrenda', () => {
  let component: AgregarPrenda;
  let fixture: ComponentFixture<AgregarPrenda>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AgregarPrenda],
    }).compileComponents();

    fixture = TestBed.createComponent(AgregarPrenda);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
