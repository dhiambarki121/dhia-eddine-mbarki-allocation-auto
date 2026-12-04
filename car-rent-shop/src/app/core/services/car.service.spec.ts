import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { environment } from '../../../environments/environment';
import { CarService } from './car.service';
import { CarResponse } from '../models/car.model';

describe('CarService', () => {
  let service: CarService;
  let httpMock: HttpTestingController;
  const carsUrl = `${environment.apiUrl}/cars`;

  const mockCars: CarResponse[] = [
    {
      id: 1,
      brand: 'Peugeot',
      model: '208',
      category: 'CITADINE',
      transmission: 'MANUELLE',
      pricePerDay: 85,
      city: 'Tunis',
      available: true,
      imageUrl: ''
    } as CarResponse
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        CarService,
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });

    service = TestBed.inject(CarService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should load cars and update signal state', () => {
    service.loadCars({ city: 'Tunis' }).subscribe((cars) => {
      expect(cars.length).toBe(1);
      expect(cars[0].brand).toBe('Peugeot');
      expect(service.cars().length).toBe(1);
      expect(service.loading()).toBe(false);
    });

    const req = httpMock.expectOne((r) => r.url === carsUrl && r.params.get('city') === 'Tunis');
    expect(req.request.method).toBe('GET');
    req.flush(mockCars);
  });

  it('should delete a car and remove it from cars signal', () => {
    service.loadCars().subscribe();
    const getReq = httpMock.expectOne(carsUrl);
    getReq.flush(mockCars);

    service.deleteCar(1).subscribe(() => {
      expect(service.cars().length).toBe(0);
    });

    const delReq = httpMock.expectOne(`${carsUrl}/1`);
    expect(delReq.request.method).toBe('DELETE');
    delReq.flush(null);
  });
});