import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'tndPrice',
  standalone: true
})
export class TndPricePipe implements PipeTransform {
  transform(value: number | null | undefined, perDay: boolean = false): string {
    if (value === null || value === undefined || Number.isNaN(Number(value))) {
      return '0.00 TND';
    }

    const formatted = Number(value).toFixed(2);
    return perDay ? `${formatted} TND / jour` : `${formatted} TND`;
  }
}