
import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { ChatSession, LlmModel } from 'src/app/model/interfaces';
import { LlmService } from 'src/app/controller/llm.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-sidebar',
  templateUrl: './side-bar.component.html',
  standalone: true,
    imports:[
      CommonModule,
      FormsModule
    ],
  styleUrls: ['./side-bar.component.css']
})
export class SideBarComponent implements OnInit, OnDestroy {
  sessions: ChatSession[] = [];
  models: LlmModel[] = [];
  activeSessionId: string | null = null;
  collapsed = false;
  private destroy$ = new Subject<void>();

  constructor(public llmService: LlmService) {}

  ngOnInit() {
    this.llmService.sessions$.pipe(takeUntil(this.destroy$)).subscribe(s => this.sessions = s);
    this.llmService.models$.pipe(takeUntil(this.destroy$)).subscribe(m => this.models = m);
    this.llmService.activeSessionId$.pipe(takeUntil(this.destroy$)).subscribe(id => this.activeSessionId = id);
  }

  ngOnDestroy() { this.destroy$.next(); this.destroy$.complete(); }

  newChat() { this.llmService.createNewSession(); }
  selectSession(id: string) { this.llmService.setActiveSession(id); }
  deleteSession(e: Event, id: string) { e.stopPropagation(); this.llmService.deleteSession(id); }
  toggleModel(modelId: string) { this.llmService.toggleModel(modelId); }
  toggleCollapse() { this.collapsed = !this.collapsed; }

  formatDate(date: Date): string {
    const now = new Date();
    const diff = now.getTime() - new Date(date).getTime();
    const days = Math.floor(diff / 86400000);
    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days} days ago`;
    return new Date(date).toLocaleDateString();
  }
}
