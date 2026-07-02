import { Redirect, Route } from 'react-router-dom';
import {
  IonApp,
  IonRouterOutlet,
  IonTabs,
  IonTabBar,
  IonTabButton,
  IonIcon,
  IonLabel,
  setupIonicReact,
} from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { waterOutline, listOutline, settingsOutline } from 'ionicons/icons';

import CustomerEntry from './pages/CustomerEntry';
import Dashboard from './pages/Dashboard';
import AdminConfig from './pages/AdminConfig';

/* Ionic core CSS */
import '@ionic/react/css/core.css';
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';
import '@ionic/react/css/padding.css';
import '@ionic/react/css/float-elements.css';
import '@ionic/react/css/text-alignment.css';
import '@ionic/react/css/text-transformation.css';
import '@ionic/react/css/flex-utils.css';
import '@ionic/react/css/display.css';

import './App.css';

setupIonicReact();

export default function App() {
  return (
    <IonApp>
      <IonReactRouter>
        <IonTabs>
          <IonRouterOutlet>
            <Route exact path="/entry" component={CustomerEntry} />
            <Route exact path="/dashboard" component={Dashboard} />
            <Route exact path="/admin" component={AdminConfig} />
            <Route exact path="/">
              <Redirect to="/entry" />
            </Route>
          </IonRouterOutlet>

          <IonTabBar slot="bottom">
            <IonTabButton tab="entry" href="/entry">
              <IonIcon icon={waterOutline} />
              <IonLabel>New Delivery</IonLabel>
            </IonTabButton>

            <IonTabButton tab="dashboard" href="/dashboard">
              <IonIcon icon={listOutline} />
              <IonLabel>Dashboard</IonLabel>
            </IonTabButton>

            <IonTabButton tab="admin" href="/admin">
              <IonIcon icon={settingsOutline} />
              <IonLabel>Config</IonLabel>
            </IonTabButton>
          </IonTabBar>
        </IonTabs>
      </IonReactRouter>
    </IonApp>
  );
}
