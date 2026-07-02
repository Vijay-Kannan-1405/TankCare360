import { useState } from 'react';
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonCard,
  IonCardContent,
  IonItem,
  IonInput,
  IonButton,
  IonToast,
  IonIcon,
} from '@ionic/react';
import { pricetagOutline, saveOutline } from 'ionicons/icons';
import { useAdminConfig } from '../hooks/useAdminConfig';

export default function AdminConfig() {
  const { config, updateConfig } = useAdminConfig();
  const [price, setPrice] = useState(String(config.price_per_1000_ltr));
  const [discount, setDiscount] = useState(String(config.discount_percent));
  const [showToast, setShowToast] = useState(false);

  function handleSave() {
    updateConfig({
      price_per_1000_ltr: Number(price) || 800,
      discount_percent: Number(discount) || 0,
    });
    setShowToast(true);
  }

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonTitle>Settings</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">
        <div className="ion-text-center" style={{ padding: '20px 0 10px' }}>
          <IonIcon icon={pricetagOutline} className="config-icon" />
          <p style={{ fontSize: 15, fontWeight: 600, color: '#333', margin: '4px 0 0' }}>
            Pricing Configuration
          </p>
          <p style={{ fontSize: 13, color: '#888', margin: '2px 0 0' }}>
            These settings are stored locally on this device.
          </p>
        </div>

        <IonCard>
          <IonCardContent>
            <IonItem lines="full" style={{ '--border-radius': '10px', marginBottom: 8 }}>
              <IonInput
                label="Price per 1000 Ltrs (₹)"
                labelPlacement="stacked"
                type="number"
                value={price}
                onIonInput={(e) => setPrice(e.detail.value)}
                placeholder="800"
              />
            </IonItem>

            <IonItem lines="full" style={{ '--border-radius': '10px' }}>
              <IonInput
                label="Discount Percent (%)"
                labelPlacement="stacked"
                type="number"
                value={discount}
                onIonInput={(e) => setDiscount(e.detail.value)}
                placeholder="0"
              />
            </IonItem>
          </IonCardContent>
        </IonCard>

        <IonButton
          expand="block"
          size="large"
          className="ion-margin-top"
          onClick={handleSave}
          style={{ '--border-radius': '12px', height: 48 }}
        >
          <IonIcon icon={saveOutline} slot="start" />
          Save Config
        </IonButton>

        {/* Current config preview */}
        <div style={{
          background: '#f8f9fa',
          borderRadius: 12,
          padding: 16,
          marginTop: 20,
        }}>
          <p style={{ fontSize: 13, fontWeight: 600, margin: '0 0 8px', color: '#555' }}>
            Current Settings
          </p>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
            <span style={{ fontSize: 13, color: '#777' }}>Price / 1000L</span>
            <span style={{ fontSize: 14, fontWeight: 600, color: '#333' }}>₹{config.price_per_1000_ltr}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 13, color: '#777' }}>Discount</span>
            <span style={{ fontSize: 14, fontWeight: 600, color: '#333' }}>{config.discount_percent}%</span>
          </div>
        </div>

        <IonToast
          isOpen={showToast}
          onDidDismiss={() => setShowToast(false)}
          message="Config saved successfully!"
          duration={2000}
          color="success"
          position="top"
        />
      </IonContent>
    </IonPage>
  );
}
