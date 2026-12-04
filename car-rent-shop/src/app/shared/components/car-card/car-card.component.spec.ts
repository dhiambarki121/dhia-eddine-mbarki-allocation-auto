import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CarCardComponent } from './car-card.component';
import { CarResponse } from '../../../core/models/car.model';

describe('CarCardComponent', () => {
  let component: CarCardComponent;
  let fixture: ComponentFixture<CarCardComponent>;

  const mockCar: CarResponse = {
    id: 1,
    brand: 'Peugeot',
    model: '208',
    category: 'CITADINE',
    pricePerDay: 120,
    transmission: 'MANUELLE',
    seats: 5,
    city: 'Tunis',
    imageUrl: '',
    available: true
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CarCardComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CarCardComponent);
    component = fixture.componentInstance;

    // Fournir la voiture obligatoire au composant
    fixture.componentRef.setInput('car', mockCar);

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the car information', () => {
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.textContent).toContain('Peugeot 208');
    expect(compiled.textContent).toContain('Tunis');
    expect(compiled.textContent).toContain('Disponible');
  });

  it('should emit the selected car when clicking the button', () => {
    let selectedCar: CarResponse | undefined;

    component.selectCar.subscribe((car) => {
      selectedCar = car;
    });

    const button = fixture.nativeElement.querySelector('button');
    button.click();

    expect(selectedCar).toEqual(mockCar);
  });
});