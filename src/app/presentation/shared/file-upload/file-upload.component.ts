import { Component, ElementRef, OnInit, output, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';

@Component({
  selector: 'ultra-file-upload',
  imports: [
    FormsModule,
    MatIcon,
    MatIconButton,
    MatButton
  ],
  templateUrl: './file-upload.component.html',
  styleUrl: './file-upload.component.scss'
})
export class FileUploadComponent implements OnInit {

  public file: File | null = null;
  public inputFileName: string = '';

  public startProcessingData = output<File>();
  public clearFile = output<null>();

  @ViewChild('fileUpload') fileUpload: ElementRef<any> | undefined = undefined;

  constructor() {
  }

  public ngOnInit() {

  }

  public chooseFile(): void {

    if (this.fileUpload) this.fileUpload.nativeElement.click()
  }

  public onFileSelected(event: FileList | null): void {

    const file = event && event.item(0);
    this.file = file;
  }

  public processData(event: MouseEvent): void {
    this.startProcessingData.emit(this.file!);
  }

  public removeFile(): void {
    this.file = null;
    this.clearInputElement();
    this.clearFile.emit(null);
  }

  private clearInputElement(): void {
    this.fileUpload!.nativeElement.value = ''
  }
}


