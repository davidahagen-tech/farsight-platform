import { useState } from 'react';
import { supabase } from '../lib/supabase';

interface CreditTopUpProps {
  currentCredits: number;
  userId: string;
  onClose?: () => void;
}

const PACKS = [
  { label: 'Starter', credits: 300, price: '$9', priceId: 'price_1TDqcYAgy3XQD94uzuWurE9R', popular: false },
  { label: 'Pro Pack', credits: 700, price: '$19', priceId: 'price_1TDqe0Agy3XQD94uPepuL2Wk', popular: true },
  { label: 'Power', credits: 2000, price: '$49', priceId: 'price_1TDqfPAgy3XQD94u99jfyOfc', popular: false },
];

export default function CreditTopUp({ currentCredits, userId, onClose }: CreditTopUpProps) {
  const [loading, setLoading] = useState<string | null>(null);

  const handlePurchase = async (priceId: string, packLabel: string) => {
    setLoading(priceId);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token;
      const res = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/stripe-checkout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          price_id: priceId,
          user_id: userId,
          is_credit_pack: true,
          success_url: window.location.href + '?topup=success',
          cancel_url: window.location.href,
        }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        console.error('No checkout URL returned', data);
      }
    } catch (err) {
      console.error('Checkout error:', err);
    } finally {
      setLoading(null);
    }
  };

  return (
    <div style={{
      background: 'linear-gradient(135deg, #0a0a0a 0%, #111 100%)',
      border: '1px solid #00ff8844',
      borderRadius: '12px',
      padding: '16px',
      marginTop: '8px',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <div>
          <div style={{ color: '#00ff88', fontSize: '12px', fontWeight: 700, letterSpacing: '0.1em' }}>⚡ LOW CREDITS</div>
          <div style={{ color: '#ffffff99', fontSize: '11px', marginTop: '2px' }}>
            {currentCredits} credits remaining — top up to keep creating
          </div>
        </div>
        {onClose && (
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#ffffff44', cursor: 'pointer', fontSize: '16px' }}>×</button>
        )}
      </div>
      <div style={{ display: 'flex', gap: '8px', flexDirection: 'column' }}>
        {PACKS.map(pack => (
          <button
            key={pack.priceId}
            onClick={() => handlePurchase(pack.priceId, pack.label)}
            disabled={loading === pack.priceId}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              background: pack.popular ? 'linear-gradient(135deg, #00ff8820, #00ff8808)' : '#ffffff08',
              border: pack.popular ? '1px solid #00ff8866' : '1px solid #ffffff15',
              borderRadius: '8px',
              padding: '10px 14px',
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading && loading !== pack.priceId ? 0.5 : 1,
              width: '100%',
            }}
          >
            <div style={{ textAlign: 'left' }}>
              <span style={{ color: '#ffffff', fontSize: '13px', fontWeight: 600 }}>{pack.label}</span>
              {pack.popular && <span style={{ marginLeft: '6px', color: '#00ff88', fontSize: '10px', fontWeight: 700 }}>BEST VALUE</span>}
              <div style={{ color: '#ffffff66', fontSize: '11px' }}>{pack.credits.toLocaleString()} credits</div>
            </div>
            <div style={{ color: '#00ff88', fontSize: '14px', fontWeight: 700 }}>
              {loading === pack.priceId ? '...' : pack.price}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
