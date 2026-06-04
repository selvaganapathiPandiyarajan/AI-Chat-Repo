
import { RouterModule, Routes } from '@angular/router';
import { ChatAreaComponent } from './Componets/chat-area/chat-area.component';
import { SearchBarComponent } from './Componets/search-bar/search-bar.component';
import { ModelCardsComponent } from './Componets/model-cards/model-cards.component';

const routes: Routes = [
  {path:'',component:ChatAreaComponent},
  {path:'chat',component:ChatAreaComponent},
  {path:'search',component:SearchBarComponent},
  {path:'model',component:ModelCardsComponent},

  {
    path: '',
    loadComponent: () =>
      import('./Componets/chat-area/chat-area.component')
        .then(mod => mod.ChatAreaComponent)
  }
];

export default routes;
