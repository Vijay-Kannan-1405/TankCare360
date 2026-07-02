import { useState, useMemo } from 'react';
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
  IonSpinner,
  IonToast,
  IonIcon,
  IonSelect,
  IonSelectOption,
} from '@ionic/react';
import {
  personOutline,
  callOutline,
  waterOutline,
  sendOutline,
  pricetagOutline,
  flagOutline,
} from 'ionicons/icons';
import { getAdminConfig } from '../utils/storage';
import { calculateBill } from '../utils/calculate';
import { validateMobile, validateName, validateTankCapacity } from '../utils/validation';
import { submitEntry } from '../utils/api';

export default function CustomerEntry() {
  const config = getAdminConfig();

  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [tankCapacity, setTankCapacity] = useState('');
  const [discountPercent, setDiscountPercent] = useState(String(config.discount_percent));
  const [status, setStatus] = useState('upcoming');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ open: false, message: '', color: 'success' });

  const bill = useMemo(() => {
    const cap = Number(tankCapacity);
    if (!cap || cap <= 0) return null;
    return calculateBill(cap, config.price_per_1000_ltr, Number(discountPercent) || 0);
  }, [tankCapacity, config.price_per_1000_ltr, discountPercent]);

  function getErrors() {
    const errors = [];
    if (!validateName(name)) errors.push('Name is required.');
    if (!validateMobile(mobile)) errors.push('Mobile must be 10 digits.');
    if (!validateTankCapacity(tankCapacity)) errors.push('Tank capacity must be a positive number.');
    const disc = Number(discountPercent);
    if (isNaN(disc) || disc < 0 || disc > 100) errors.push('Discount must be 0–100.');
    return errors;
  }

  async function handleSubmit() {
    const errors = getErrors();
    if (errors.length > 0) {
      setToast({ open: true, message: errors.join(' '), color: 'danger' });
      return;
    }

    setLoading(true);
    try {
      const payload = {
        name: name.trim(),
        mobile: mobile.trim(),
        tank_capacity: Number(tankCapacity),
        amount: bill.amount,
        discount: bill.discount,
        final_amount: bill.final_amount,
        status,
      };

      await submitEntry(payload);
      setToast({ open: true, message: 'Entry submitted successfully!', color: 'success' });
      setName('');
      setMobile('');
      setTankCapacity('');
      setDiscountPercent(String(config.discount_percent));
      setStatus('upcoming');
    } catch (err) {
      setToast({
        open: true,
        message: `Submission failed: ${err.message}`,
        color: 'danger',
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonTitle>New Delivery</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">
        {/* Customer Form */}
        <IonCard>
          <IonCardContent>
            <p style={{ fontSize: 15, fontWeight: 600, marginBottom: 12, color: '#333' }}>
              Customer Details
            </p>

            <IonItem lines="full" style={{ '--border-radius': '10px', marginBottom: 8 }}>
              <IonIcon icon={personOutline} slot="start" color="primary" />
              <IonInput
                label="Name"
                labelPlacement="stacked"
                type="text"
                value={name}
                onIonInput={(e) => setName(e.detail.value)}
                placeholder="Customer name"
              />
            </IonItem>

            <IonItem lines="full" style={{ '--border-radius': '10px', marginBottom: 8 }}>
              <IonIcon icon={callOutline} slot="start" color="primary" />
              <IonInput
                label="Mobile Number"
                labelPlacement="stacked"
                type="tel"
                value={mobile}
                maxlength={10}
                onIonInput={(e) => setMobile(e.detail.value)}
                placeholder="10-digit mobile"
              />
            </IonItem>

            <IonItem lines="full" style={{ '--border-radius': '10px', marginBottom: 8 }}>
              <IonIcon icon={waterOutline} slot="start" color="primary" />
              <IonInput
                label="Tank Capacity (Litres)"
                labelPlacement="stacked"
                type="number"
                value={tankCapacity}
                onIonInput={(e) => setTankCapacity(e.detail.value)}
                placeholder="e.g. 5000"
              />
            </IonItem>

            <IonItem lines="full" style={{ '--border-radius': '10px', marginBottom: 8 }}>
              <IonIcon icon={pricetagOutline} slot="start" color="primary" />
              <IonInput
                label="Discount (%)"
                labelPlacement="stacked"
                type="number"
                value={discountPercent}
                onIonInput={(e) => setDiscountPercent(e.detail.value)}
                placeholder={`Default: ${config.discount_percent}%`}
                min={0}
                max={100}
              />
            </IonItem>

            <IonItem lines="full" style={{ '--border-radius': '10px' }}>
              <IonIcon icon={flagOutline} slot="start" color="primary" />
              <IonSelect
                label="Status"
                labelPlacement="stacked"
                value={status}
                onIonChange={(e) => setStatus(e.detail.value)}
                interface="popover"
              >
                <IonSelectOption value="upcoming">Upcoming</IonSelectOption>
                <IonSelectOption value="completed">Completed</IonSelectOption>
              </IonSelect>
            </IonItem>
          </IonCardContent>
        </IonCard>

        {/* Live Bill Summary */}
        {bill && (
          <div className="bill-summary">
            <p style={{ fontSize: 14, fontWeight: 600, margin: '0 0 8px', color: '#333' }}>
              Bill Summary
            </p>
            <div className="bill-row">
              <span>Amount</span>
              <span>₹{bill.amount.toFixed(2)}</span>
            </div>
            <div className="bill-row">
              <span>Discount ({discountPercent || 0}%)</span>
              <span style={{ color: '#eb445a' }}>-₹{bill.discount.toFixed(2)}</span>
            </div>
            <div className="bill-row total">
              <span>Final Amount</span>
              <span>₹{bill.final_amount.toFixed(2)}</span>
            </div>
          </div>
        )}

        <IonButton
          expand="block"
          size="large"
          className="ion-margin-top"
          onClick={handleSubmit}
          disabled={loading}
          style={{ '--border-radius': '12px', height: 48 }}
        >
          {loading ? (
            <IonSpinner name="crescent" />
          ) : (
            <>
              <IonIcon icon={sendOutline} slot="start" />
              Submit Entry
            </>
          )}
        </IonButton>

        <IonToast
          isOpen={toast.open}
          onDidDismiss={() => setToast((t) => ({ ...t, open: false }))}
          message={toast.message}
          duration={3000}
          color={toast.color}
          position="top"
        />
      </IonContent>
    </IonPage>
  );
}
