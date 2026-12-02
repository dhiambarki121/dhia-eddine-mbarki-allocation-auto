import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CarResponse } from '../../../core/models/car.model';
import { TndPricePipe } from '../../pipes/tnd-price.pipe';

@Component({
  selector: 'app-car-card',
  standalone: true,
  imports: [CommonModule, TndPricePipe],
  templateUrl: './car-card.component.html',
  styleUrl: './car-card.component.css'
})
export class CarCardComponent {
  @Input({ required: true }) car!: CarResponse;
  @Output() selectCar = new EventEmitter<CarResponse>();

  readonly fallbackImage =
    'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=900&q=80';

  onSelect(): void {
    this.selectCar.emit(this.car);
  }
}
