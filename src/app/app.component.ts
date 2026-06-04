import { Component } from '@angular/core';
import {RouterModule} from '@angular/router'
import { ChatAreaComponent } from './Componets/chat-area/chat-area.component';
import { SideBarComponent } from './Componets/side-bar/side-bar.component';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
  standalone: true,
  imports: [RouterModule,ChatAreaComponent,SideBarComponent],

})
export class AppComponent {
  title = 'Dit';
}
