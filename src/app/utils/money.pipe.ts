import { Pipe, PipeTransform } from '@angular/core';

const fmt = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' });

@Pipe({ name: 'money' })
export class MoneyPipe implements PipeTransform {
  transform(value: number | string | null | undefined): string {
    return fmt.format(Number(value ?? 0));
  }
}
