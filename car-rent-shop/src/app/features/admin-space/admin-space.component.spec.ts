import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { of } from 'rxjs';
import { vi } from 'vitest';

import { AdminSpaceComponent } from './admin-space.component';

import { CarService } from '../../core/services/car.service';
import { AllocationService } from '../../core/services/allocation.service';

import { CarResponse } from '../../core/models/car.model';
import { AllocationResponse } from '../../core/models/allocation.model';

describe('AdminSpaceComponent', () => {
  let component: AdminSpaceComponent;
  let fixture: ComponentFixture<AdminSpaceComponent>;

  // Simulation de CarService
  const carServiceMock = {
    cars: signal<CarResponse[]>([]),

    loadCars: vi.fn().mockReturnValue(of([])),

    createCar: vi.fn().mockReturnValue(
      of({} as CarResponse)
    ),

    updateCar: vi.fn().mockReturnValue(
      of({} as CarResponse)
    ),

    deleteCar: vi.fn().mockReturnValue(
      of(undefined)
    )
  };

  // Simulation de AllocationService
  const allocationServiceMock = {
    adminAllocations: signal<AllocationResponse[]>([]),

    loadAllAllocations: vi.fn().mockReturnValue(of([])),

    approveAllocation: vi.fn().mockReturnValue(
      of({} as AllocationResponse)
    ),

    rejectAllocation: vi.fn().mockReturnValue(
      of({} as AllocationResponse)
    ),

    markAsReturned: vi.fn().mockReturnValue(
      of({} as AllocationResponse)
    )
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    await TestBed.configureTestingModule({
      imports: [AdminSpaceComponent],
      providers: [
        {
          provide: CarService,
          useValue: carServiceMock
        },
        {
          provide: AllocationService,
          useValue: allocationServiceMock
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AdminSpaceComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load cars when the component initializes', () => {
    expect(carServiceMock.loadCars).toHaveBeenCalled();
  });

  it('should load allocations when the component initializes', () => {
    expect(allocationServiceMock.loadAllAllocations).toHaveBeenCalled();
  });

  it('should have an invalid form initially', () => {
    expect(component.carForm.invalid).toBe(true);
  });

  it('should reset the car form', () => {
    component.carForm.patchValue({
      brand: 'Peugeot',
      model: '208'
    });

    component.resetCarForm();

    expect(component.editingCarId()).toBeNull();
    expect(component.carForm.get('brand')?.value).toBe('');
    expect(component.carForm.get('model')?.value).toBe('');
  });

  it('should filter allocations by status', () => {
    component.onFilterStatusChange('PENDING');

    expect(component.statusFilter()).toBe('PENDING');

    expect(allocationServiceMock.loadAllAllocations)
      .toHaveBeenLastCalledWith('PENDING');
  });

  it('should save an admin note for an allocation', () => {
    component.setNoteForAllocation(1, 'Documents vérifiés');

    expect(component.adminNotes()[1]).toBe('Documents vérifiés');
  });
});