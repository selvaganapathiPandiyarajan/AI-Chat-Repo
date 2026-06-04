import { Injectable, NgZone } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { VoiceState } from 'src/app/model/interfaces';


declare var webkitSpeechRecognition: any;
declare var SpeechRecognition: any;

@Injectable({ providedIn: 'root' })
export class VoiceService {
  private recognition: any = null;
  private _state$ = new BehaviorSubject<VoiceState>({
    isListening: false,
    isSupported: false,
    transcript: ''
  });

  state$ = this._state$.asObservable();

  constructor(private ngZone: NgZone) {
    const SpeechRecognitionAPI = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognitionAPI) {
      this.recognition = new SpeechRecognitionAPI();
      this.recognition.continuous = false;
      this.recognition.interimResults = true;
      this.recognition.lang = 'en-US';
      this._state$.next({ ...this._state$.value, isSupported: true });
      this.setupListeners();
    }
  }

  private setupListeners() {
    this.recognition.onresult = (event: any) => {
      this.ngZone.run(() => {
        const transcript = Array.from(event.results)
          .map((r: any) => r[0].transcript)
          .join('');
        this._state$.next({ ...this._state$.value, transcript });
      });
    };

    this.recognition.onend = () => {
      this.ngZone.run(() => {
        this._state$.next({ ...this._state$.value, isListening: false });
      });
    };

    this.recognition.onerror = (event: any) => {
      this.ngZone.run(() => {
        console.warn('Speech recognition error:', event.error);
        this._state$.next({ ...this._state$.value, isListening: false });
      });
    };
  }

  startListening() {
    if (!this.recognition) return;
    this._state$.next({ ...this._state$.value, isListening: true, transcript: '' });
    this.recognition.start();
  }

  stopListening() {
    if (!this.recognition) return;
    this.recognition.stop();
    this._state$.next({ ...this._state$.value, isListening: false });
  }

  toggleListening() {
    if (this._state$.value.isListening) {
      this.stopListening();
    } else {
      this.startListening();
    }
  }

  clearTranscript() {
    this._state$.next({ ...this._state$.value, transcript: '' });
  }
}
