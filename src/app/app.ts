import { Component } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular';
import { ConnectionStatusComponent } from './shared/components/connection-status.component';

@Component({
  selector: 'app-root',
  imports: [IonApp, IonRouterOutlet, ConnectionStatusComponent],
  template: `
    <ion-app>
      <ion-router-outlet />
      <app-connection-status />
    </ion-app>
  `,
})
export class App {}
