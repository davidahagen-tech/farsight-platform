import { useEffect } from 'react';
import { supabase } from '../lib/supabase';

export function useStripeCheckout() {
  useEffect(() => {
    if (window.location.pathname !== '/pricing') return;

    const priceMap: Record<string, string> = {
      'Go Pro →': 'price_1T6EHeAgy3XQD94uJ7gzYDp6',
      'Contact Us →': 'price_1T6EIHAgy3XQD94uB49WR1Eq',
      'Get Agency →': 'price_1T6EIHAgy3XQD94uB49WR1Eq'
    };

    const handler = async (e: Event) => {
      const target = e.target as HTMLElement;
      const text = target.textContent?.trim() || '';
      const priceId = priceMap[text];
      if (!priceId) return;

      e.preventDefault();
      console.log('STRIPE CHECKOUT:', text, priceId);

      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { window.location.href = '/auth'; return; }

      const res = await fetch('https://rgwqwhhhsopxfnlzlaer.supabase.co/functions/v1/stripe-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + session.access_token },
        body: JSON.stringify({ priceId: priceId, successUrl: window.location.origin + '/pricing?success=true', cancelUrl: window.location.origin + '/pricing?canceled=true' })
      });
      const data = await res.json();
      if (data.url) window.location.href = data.url;
    };

    document.addEventListener('click', handler);
    return () => document.removeEventListener('click', handler);
  }, []);
}
