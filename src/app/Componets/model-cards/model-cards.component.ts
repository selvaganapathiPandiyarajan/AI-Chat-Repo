
import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { ChatSession, ModelResponse, ChatMessage } from 'src/app/model/interfaces';
import { LlmService } from 'src/app/controller/llm.service';
import { BrowserModule } from '@angular/platform-browser';

import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-model-cards',
  templateUrl: './model-cards.component.html',
    standalone: true,
  imports:[
    CommonModule,
    FormsModule
  ],
  styleUrls: ['./model-cards.component.css']
})
export class ModelCardsComponent implements OnInit, OnDestroy {
  session: ChatSession | undefined;
  isLoading = false;
  private destroy$ = new Subject<void>();

  constructor(private llmService: LlmService) {}

  ngOnInit() {
    this.llmService.sessions$.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.session = this.llmService.activeSession;
    });
    this.llmService.activeSessionId$.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.session = this.llmService.activeSession;
    });
    this.llmService.loading$.pipe(takeUntil(this.destroy$)).subscribe(l => this.isLoading = l);
  }
  onSuggestionClick(e: Event) {
    const target = e.target as HTMLElement;
    const value = target.getAttribute('value');
    console.log(value,"vaaaa");  
      if(value){
        this.llmService.setPrompt(value);

   
  }
}
  ngOnDestroy() { this.destroy$.next(); this.destroy$.complete(); }

  get lastUserMessage(): ChatMessage | undefined {
    if (!this.session) return undefined;
    const userMsgs = this.session.messages.filter(m => m.role === 'user');
    return userMsgs[userMsgs.length - 1];
  }

  get modelResponses(): ModelResponse[] {
    if (!this.session) return [];
    const lastAssist = [...this.session.messages].reverse().find(m => m.role === 'assistant');
    return lastAssist?.modelResponses || [];
  }

  get sortedResponses(): ModelResponse[] {
    return [...this.modelResponses].sort((a, b) => (a.rank || 99) - (b.rank || 99));
  }

  getRankLabel(rank: number | undefined): string {
    if (!rank) return '';
    if (rank === 1) return 'Fastest';
    if (rank === 2) return '2nd';
    return '3rd';
  }

  getProviderLabel(provider: string): string {
    const map: Record<string, string> = { openai: 'OpenAI', anthropic: 'Anthropic', ollama: 'Ollama' };
    return map[provider] || provider;
  }

  formatTime(ms: number): string {
    return ms >= 1000 ? (ms / 1000).toFixed(1) + 's' : ms + 'ms';
  }

  formatContent(content: string): string {
    // Simple markdown-like formatting
    return content
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/^#{1,3} (.+)$/gm, '<span class="md-heading">$1</span>')
      .replace(/^(\d+\.) /gm, '<span class="md-num">$1</span> ')
      .replace(/^- /gm, '<span class="md-bullet">•</span> ')
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\n/g, '<br>');
  }

  get allMessages(): ChatMessage[] {
    return this.session?.messages || [];
  }
}
