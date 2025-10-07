import { Component, inject, signal } from '@angular/core';
import { MatTableModule } from '@angular/material/table';

import { FileUploadComponent } from '../../shared/file-upload/file-upload.component';
import { CsvService } from '../../../domain/services/csv-parse.service';
import { PairResult, RecordRow } from '../../../domain/interfaces/global';
import { DataService } from '../../../domain/services/data.service';

@Component({
  selector: 'ultra-dashboard-component',
  imports: [
    FileUploadComponent,
    MatTableModule
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent {

  protected readonly title = signal('Employees-Ultra');

  public employeeResult = signal<PairResult | null>(null);

  private fileContent: string = '';

  public ELEMENT_DATA = signal<PairResult[]>([]);
  public displayedColumns: string[] = ['empId1', 'empId2', 'prjId', 'daysWorked'];
  public dataSource = this.ELEMENT_DATA;

  private readonly csvService: CsvService = inject(CsvService);
  private readonly dataService: DataService = inject(DataService);

  constructor() {
  }

  public processSelectedFile(selectedFile: File): void {

    if (selectedFile) {

      const reader = new FileReader();

      reader.onload = () => {
        const text = reader.result as string;
        this.fileContent = text;
        this.parseData();
      }

      reader.readAsText(selectedFile);
    }
  }

  public clearFileEvent(): void {
    this.employeeResult.set(null);
  }

  private parseData(): void {

    const recodRows: RecordRow[] = this.csvService.parseCsv(this.fileContent);
    const result: PairResult | null = this.dataService.findLongestPair(recodRows);
    const resultGroup: PairResult[] | null = this.dataService.groupEmployeePairs(recodRows);

    if (resultGroup) this.ELEMENT_DATA.set(resultGroup);

    this.employeeResult.set(result);
  }
}
