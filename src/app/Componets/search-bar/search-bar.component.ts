
import { Component, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { FileAttachment, VoiceState } from 'src/app/model/interfaces';
import { LlmService } from 'src/app/controller/llm.service';
import { VoiceService } from 'src/app/controller/voice.service';
import { FormsModule } from '@angular/forms';
import { BrowserModule } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';
import { createWorker } from 'tesseract.js';

@Component({
  selector: 'app-search-bar',
  templateUrl: './search-bar.component.html',
    standalone: true,
     imports:[
    CommonModule,
    FormsModule
  ],
  styleUrls: ['./search-bar.component.css']
})
export class SearchBarComponent implements OnInit, OnDestroy {
  @ViewChild('textarea') textareaRef!: ElementRef<HTMLTextAreaElement>;
  @ViewChild('fileInput') fileInputRef!: ElementRef<HTMLInputElement>;
  @ViewChild('imageInput') imageInputRef!: ElementRef<HTMLInputElement>;

  prompt = '';
  attachments: FileAttachment[] = [];
  voiceState: VoiceState = { isListening: false, isSupported: false, transcript: '' };
  isLoading = false;
  isDragOver = false;
resultVal:any;
  private destroy$ = new Subject<void>();

  constructor(
    private llmService: LlmService,
    private voiceService: VoiceService
  ) {}

  ngOnInit() {
     this.llmService.prompt$.subscribe(prompt => { if (prompt) { this.prompt = prompt; }});
    this.llmService.loading$.pipe(takeUntil(this.destroy$)).subscribe(l => this.isLoading = l);
    this.voiceService.state$.pipe(takeUntil(this.destroy$)).subscribe(state => {
      this.voiceState = state;
      if (state.transcript) {
        this.prompt = state.transcript;
        this.autoResize();
      }

    });
  }

  ngOnDestroy() { this.destroy$.next(); this.destroy$.complete(); }

  async send() {
    const text = this.prompt.trim();
    if (!text || this.isLoading) return;
    const atts = [...this.attachments];
    this.prompt = '';
    this.attachments = [];
    this.autoResize();
    await this.llmService.sendMessage(text, atts);
  }

  onKeydown(e: KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      this.send();
    }
  }

  onInput() { this.autoResize(); }

  autoResize() {
    setTimeout(() => {
      if (this.textareaRef) {
        const el = this.textareaRef.nativeElement;
        el.style.height = 'auto';
        el.style.height = Math.min(el.scrollHeight, 200) + 'px';
      }
    });
  }

  toggleVoice() { this.voiceService.toggleListening(); }

  openFileDialog() { this.fileInputRef.nativeElement.click(); }
  openImageDialog() { this.imageInputRef.nativeElement.click(); }

  onFileSelected(e: Event, type: 'file' | 'image') {
    
    const input = e.target as HTMLInputElement;
    console.log(input,"input");
    if (!input.files?.length) return;
    Array.from(input.files).forEach(file => this.processFile(file, type));
    input.value = '';
  }
processFile(file: File, type: 'file' | 'image') {
  const reader = new FileReader();

  reader.onload = (e) => {

    const attachment: FileAttachment = {
      name: file.name,
      type,
      size: file.size,
      dataUrl: e.target?.result as string
    };

    console.log(attachment, "attachment");

    this.attachments = [...this.attachments, attachment];

    // 👉 If CSV, parse here
    if (file.name.endsWith('.csv')) {
      let dataVal:any=this.parseCSV(e.target?.result as string);
              this.prompt = dataVal;

      console.log(dataVal,"dataVal");
    }
    if (file.type.startsWith('image/')) {
      this.processImage(file);
     this.prompt = this.resultVal;
       }
  };

  // ✅ FIX HERE
  if (file.type.startsWith('image/')) {
    reader.readAsDataURL(file);   // image preview
  } else {
    reader.readAsText(file);      // CSV / txt / other files
  }
}
async processImage(file: File) {
  const worker = await createWorker('eng');

  const result= await worker.recognize(file);
  this.resultVal=result.data.text;
  console.log('Extracted Text:', result.data.text);

  worker.terminate();
}
parseCSV(data: string) {
  console.log("Parsing CSV data...",data);
  const lines = data.split('\n');
  const headers = lines[0].split(',');

  const result = [];
  if(lines.length<1)
  {
  for (let i = 1; i < lines.length; i++) {
    if (!lines[i].trim()) continue;

    const obj: any = {};
    const current = lines[i].split(',');

    headers.forEach((h, index) => {
      obj[h.trim()] = current[index]?.trim();
    });

    result.push(obj);
  }

  console.log("CSV DATA:", result);
  return result;
}
  else
  {
    return data
  }
}
  
  removeAttachment(index: number) {
    this.attachments = this.attachments.filter((_, i) => i !== index);
  }

  onDragOver(e: DragEvent) { e.preventDefault(); this.isDragOver = true; }
  onDragLeave() { this.isDragOver = false; }
  onDrop(e: DragEvent) {
    e.preventDefault();
    this.isDragOver = false;
    const files = e.dataTransfer?.files;
    if (files) {
      Array.from(files).forEach(file => {
        const type = file.type.startsWith('image/') ? 'image' : 'file';
        this.processFile(file, type);
      });
    }
  }

  formatSize(bytes: number): string {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1048576).toFixed(1) + ' MB';
  }
}
