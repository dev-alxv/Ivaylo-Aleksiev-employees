import { Injectable } from '@angular/core';

import { RecordRow } from '../interfaces/global';

@Injectable({
  providedIn: 'root'
})
export class CsvService {

  public parseCsv(text: string): RecordRow[] {

    const lines = text.split(/\r?\n/).map(line => line.trim()).filter(line => line !== '');
    const rows: RecordRow[] = [];

    for (const line of lines) {

      // allow comma separated and optionally spaces after comma
      const parts = line.split(',').map(part => part.trim());

      if (parts.length < 4) continue;

      const emp = Number(parts[0]);
      const proj = Number(parts[1]);
      const dFrom = this.parseDate(parts[2]);
      const dTo = this.parseDate(parts[3]);

      if (Number.isNaN(emp) || Number.isNaN(proj) || !dFrom || !dTo) continue;

      rows.push({ empId: emp, projectId: proj, dateFrom: dFrom, dateTo: dTo });
    }

    return rows;
  }

  private parseDate(string: string): Date | null {

    if (!string) return null;

    const cleaned = string.trim().toUpperCase();

    if (cleaned === 'NULL' || cleaned === '') return new Date(); // use today's date

    // Accept YYYY-MM-DD and ISO-ish; Date constructor with yyyy-mm-dd is fine
    const date = new Date(cleaned);
    return isNaN(date.getTime()) ? null : new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }
}