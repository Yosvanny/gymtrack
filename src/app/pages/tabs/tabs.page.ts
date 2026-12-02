import { Component } from '@angular/core';
import { IonIcon, IonLabel, IonTabBar, IonTabButton, IonTabs } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { barbell, camera, home, location } from 'ionicons/icons';

@Component({
  selector: 'app-tabs',
  imports: [IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel],
  template: `
    <ion-tabs>
      <ion-tab-bar slot="bottom">
        <ion-tab-button tab="home">
          <ion-icon name="home" />
          <ion-label>Inicio</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="routines">
          <ion-icon name="barbell" />
          <ion-label>Rutinas</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="gym">
          <ion-icon name="location" />
          <ion-label>Gym</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="progress">
          <ion-icon name="camera" />
          <ion-label>Progreso</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  `,
})
export class TabsPage {
  constructor() {
    addIcons({ home, barbell, location, camera });
  }
}
