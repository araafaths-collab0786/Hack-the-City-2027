import type { RazorpayErrorResponse, RazorpaySuccessResponse } from '../types/razorpay';
import { apiUrl } from './api';

export interface CreateOrderResult {
  order_id: string;
  amount: number;
  currency: string;
  key_id?: string;
}

export interface VerifyPaymentResult {
  success: boolean;
  message?: string;
  order_id: string;
  payment_id: string;
}

export interface RazorpayCheckoutParams {
  amountInPaise: number; // e.g. 50000 paise for ₹500
  receipt?: string;
  teamName?: string;
  leadName?: string;
  leadEmail?: string;
  leadPhone?: string;
  bookingId?: string;
  onSuccess: (paymentResult: VerifyPaymentResult, rawResponse: RazorpaySuccessResponse) => void;
  onError: (errorMessage: string) => void;
  onDismiss?: () => void;
}

export async function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  if (window.Razorpay) return true;

  return new Promise((resolve) => {
    const existingScript = document.querySelector('script[src*="checkout.razorpay.com"]');
    if (existingScript) {
      existingScript.addEventListener('load', () => resolve(Boolean(window.Razorpay)));
      existingScript.addEventListener('error', () => resolve(false));
      if (window.Razorpay) return resolve(true);
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export async function startRazorpayCheckout(params: RazorpayCheckoutParams): Promise<void> {
  const {
    amountInPaise,
    receipt,
    teamName,
    leadName,
    leadEmail,
    leadPhone,
    bookingId,
    onSuccess,
    onError,
    onDismiss,
  } = params;

  if (amountInPaise < 100) {
    onError('Minimum payable amount is ₹1.00 (100 paise).');
    return;
  }

  const scriptLoaded = await loadRazorpayScript();
  if (!scriptLoaded || !window.Razorpay) {
    onError('Razorpay SDK failed to load. Please check your internet connection or ad blocker.');
    return;
  }

  // 1. Create order on backend
  let orderData: CreateOrderResult;
  try {
    const res = await fetch(apiUrl('/api/create-order'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        amount: amountInPaise,
        currency: 'INR',
        receipt: receipt || `rcpt_${Date.now()}`,
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Failed to create Razorpay order.');
    }
    orderData = data as CreateOrderResult;
  } catch (err) {
    onError(err instanceof Error ? err.message : 'Network error creating payment order.');
    return;
  }

  const keyId =
    orderData.key_id ||
    (typeof import.meta.env.VITE_RAZORPAY_KEY_ID === 'string'
      ? import.meta.env.VITE_RAZORPAY_KEY_ID.trim()
      : '');

  if (!keyId) {
    onError('Razorpay Key ID is not configured.');
    return;
  }

  // 2. Open Razorpay Checkout Modal
  try {
    const options = {
      key: keyId,
      amount: orderData.amount,
      currency: orderData.currency || 'INR',
      name: 'Hack the City 2027',
      description: teamName ? `Registration Fee: ${teamName}` : 'Hackathon Registration Fee',
      image: '/assets/aistudio/Hack_the_City_2027_Poster_de5eecce.png',
      order_id: orderData.order_id,
      handler: async (response: RazorpaySuccessResponse) => {
        // 3. Verify signature on backend
        try {
          const verifyRes = await fetch(apiUrl('/api/verify-payment'), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              bookingId,
            }),
          });

          const verifyData = await verifyRes.json().catch(() => ({}));
          if (!verifyRes.ok || !verifyData.success) {
            throw new Error(verifyData.error || 'Payment signature verification failed.');
          }

          onSuccess(verifyData as VerifyPaymentResult, response);
        } catch (verifyErr) {
          onError(
            verifyErr instanceof Error
              ? verifyErr.message
              : 'Payment verification failed on server.'
          );
        }
      },
      prefill: {
        name: leadName || '',
        email: leadEmail || '',
        contact: leadPhone || '',
      },
      notes: {
        event: 'Hack the City 2027',
        teamName: teamName || '',
      },
      theme: {
        color: '#ff2fd1',
      },
      modal: {
        ondismiss: () => {
          onDismiss?.();
        },
      },
    };

    const rzp = new window.Razorpay(options);
    rzp.on('payment.failed', (failResp: RazorpayErrorResponse) => {
      onError(failResp?.error?.description || 'Payment was unsuccessful or cancelled by bank.');
    });
    rzp.open();
  } catch (err) {
    onError(err instanceof Error ? err.message : 'Could not launch payment window.');
  }
}
