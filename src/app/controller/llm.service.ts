import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of, delay, map } from 'rxjs';
import { ChatSession, ChatMessage, ModelResponse, LlmModel, FileAttachment } from 'src/app/model/interfaces';
import { HttpClient } from '@angular/common/http';
@Injectable({ providedIn: 'root' })
export class LlmService {
       constructor(private http: HttpClient) { }

    private promptSource = new BehaviorSubject<string>('');

  prompt$ = this.promptSource.asObservable();
  answerGemini:any;
  answerGemma:any;
  answerQwen:any;
  setPrompt(prompt: string) {
    this.promptSource.next(prompt);
  }
  private _models: LlmModel[] = [
    { id: 'gpt4o',    name: 'gpt-4o',         provider: 'Gemini',    displayName: 'Gemini (V1 Beta)',     color: '#10a37f', enabled: true },
    { id: 'claude3',  name: 'claude-3-5-sonnet', provider: 'Gemma', displayName: 'Gemma (V3)', color: '#d97706', enabled: true },
    { id: 'gemma2',   name: 'gemma2',          provider: 'Qwen',    displayName: 'Qwen ( V2)',    color: '#7c3aed', enabled: true },
  ];

  private _sessions: ChatSession[] = [
    { id: '1', title: 'What is Java?', timestamp: new Date(Date.now() - 86400000), messages: [] },
    { id: '2', title: 'Explain REST APIs', timestamp: new Date(Date.now() - 172800000), messages: [] },
    { id: '3', title: 'React vs Angular differences', timestamp: new Date(Date.now() - 259200000), messages: [] },
    { id: '4', title: 'Docker basics tutorial', timestamp: new Date(Date.now() - 345600000), messages: [] },
    { id: '5', title: 'Python async/await guide', timestamp: new Date(Date.now() - 432000000), messages: [] },
  ];

  private _activeSessionId$ = new BehaviorSubject<string | null>(null);
  private _sessions$ = new BehaviorSubject<ChatSession[]>(this._sessions);
  private _models$ = new BehaviorSubject<LlmModel[]>(this._models);
  private _loading$ = new BehaviorSubject<boolean>(false);

  activeSessionId$ = this._activeSessionId$.asObservable();
  sessions$ = this._sessions$.asObservable();
  models$ = this._models$.asObservable();
  loading$ = this._loading$.asObservable();

  get activeSession(): ChatSession | undefined {
    return this._sessions.find(s => s.id === this._activeSessionId$.value);
  }

  setActiveSession(id: string) {
    this._activeSessionId$.next(id);
  }

  createNewSession(): string {
    const id = Date.now().toString();
    const session: ChatSession = {
      id, title: 'New conversation', timestamp: new Date(), messages: []
    };
    this._sessions = [session, ...this._sessions];
    this._sessions$.next(this._sessions);
    this._activeSessionId$.next(id);
    return id;
  }

  deleteSession(id: string) {
    this._sessions = this._sessions.filter(s => s.id !== id);
    this._sessions$.next(this._sessions);
    if (this._activeSessionId$.value === id) {
      this._activeSessionId$.next(this._sessions[0]?.id ?? null);
    }
  }

  toggleModel(modelId: string) {
    this._models = this._models.map(m =>
      m.id === modelId ? { ...m, enabled: !m.enabled } : m
    );
    this._models$.next(this._models);
  }

  async sendMessage(prompt: string, attachments: FileAttachment[] = []): Promise<void> {
    let sessionId = this._activeSessionId$.value;
    if (!sessionId) { sessionId = this.createNewSession(); }

    const session = this._sessions.find(s => s.id === sessionId)!;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: prompt,
      timestamp: new Date(),
      attachments: attachments.length ? attachments : undefined
    };

    session.messages.push(userMsg);
    if (session.title === 'New conversation' && prompt.length > 3) {
      session.title = prompt.length > 40 ? prompt.slice(0, 40) + '…' : prompt;
    }

    this._sessions$.next([...this._sessions]);
    this._loading$.next(true);

    // Simulate responses from each enabled model
    const enabledModels = this._models.filter(m => m.enabled);
    const startTime = Date.now();

    const responses: ModelResponse[] = await Promise.all(
      enabledModels.map(model => this.simulateModelResponse(model, prompt))
    );

    // Sort by responseTime for ranking
    responses.sort((a, b) => a.responseTime - b.responseTime);
    responses.forEach((r, i) => r.rank = i + 1);

    const assistantMsg: ChatMessage = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: '',
      timestamp: new Date(),
      modelResponses: responses
    };

    session.messages.push(assistantMsg);
    this._sessions$.next([...this._sessions]);
    this._loading$.next(false);
  }

 private async simulateModelResponse(
  model: LlmModel,
  prompt: string
): Promise<ModelResponse> {

  const start = Date.now();
  let content = '';

  try {

    switch (model.id) {

      case 'gpt4o':
        content = await this.gpt4oResponse(prompt);
        break;

      case 'claude3':
        content = await this.claudeResponse(prompt);
        break;

      case 'gemma2':
        content = await this.gemmaResponse(prompt);
        break;

      default:
        content = 'Model not found';
    }

  } catch (error) {

    console.error(error);

    content = 'Failed to get response from model';
  }

  return {
    modelId: model.id,
    modelName: model.displayName,
    provider: model.provider,
    color: model.color,
    content: content,
    responseTime: Date.now() - start
  };
}
private async gpt4oResponse(prompt: string): Promise<string> {
  const path = 'http://localhost:8080/api/gemini';

  return new Promise((resolve, reject) => {
    this.http.get(
      `${path}/${encodeURIComponent(prompt)}`,
      { responseType: 'text' }
    ).subscribe({
      next: (res) => resolve(res),
      error: (err) => reject(err)
    });
  });
}

private async claudeResponse(prompt: string): Promise<string> {
  const path = 'http://localhost:8080/api/gemma';

  return new Promise((resolve, reject) => {
    this.http.get(
      `${path}/${encodeURIComponent(prompt)}`,
      { responseType: 'text' }
    ).subscribe({
      next: (res) => resolve(res),
      error: (err) => reject(err)
    });
  });
}

private async gemmaResponse(prompt: string): Promise<string> {
  const path = 'http://localhost:8080/api/qwen';

  return new Promise((resolve, reject) => {
    this.http.get(
      `${path}/${encodeURIComponent(prompt)}`,
      { responseType: 'text' }
    ).subscribe({
      next: (res) => resolve(res),
      error: (err) => reject(err)
    });
  });
}

}
