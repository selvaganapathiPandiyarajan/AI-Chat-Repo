import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { ChatSession } from 'src/app/model/interfaces';
import { LlmService } from 'src/app/controller/llm.service';
import { SearchBarComponent } from '../search-bar/search-bar.component';
import { ModelCardsComponent } from '../model-cards/model-cards.component';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-chat-area',
  templateUrl: './chat-area.component.html',
  standalone:true,
  imports:[
    SearchBarComponent,
    ModelCardsComponent,
    FormsModule,
    CommonModule

  ],
  styleUrls: ['./chat-area.component.css']
})
export class ChatAreaComponent implements OnInit, OnDestroy {
  session: ChatSession | undefined;
  private destroy$ = new Subject<void>();

  constructor(private llmService: LlmService) {}

  ngOnInit() {
    this.llmService.sessions$.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.session = this.llmService.activeSession;
    });
    this.llmService.activeSessionId$.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.session = this.llmService.activeSession;
    });
  }

  ngOnDestroy() { this.destroy$.next(); this.destroy$.complete(); }

  get activeModelCount(): number {
    return 0; // handled by llm service
  }
}
