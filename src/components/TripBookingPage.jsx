import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, CalendarDays, CheckCircle2, CreditCard, LoaderCircle, MapPin, ShieldCheck } from 'lucide-react';
import { hiddenTrails } from '../data/mockData';

const paymentMethods = [
  { code: 'VISA', name: 'Visa' },
  { code: 'MASTER', name: 'Mastercard' },
  { code: 'AMEX', name: 'American Express' },
  { code: 'FRIMI', name: 'FriMi' },
  { code: 'QPLUS', name: 'QPlus' },
];

const TripBookingPage = () => {
  const { tripId } = useParams();
  const [searchParams] = useSearchParams();
  const { state: plannerPlan } = useLocation();
  const navigate = useNavigate();
  const trip = hiddenTrails.find((item) => item.id === Number(tripId));
  const orderId = searchParams.get('order_id');
  const payhereForm = useRef(null);
  const [paymentConfig, setPaymentConfig] = useState(null);
  const [bookingStatus, setBookingStatus] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [checkout, setCheckout] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('');
  const [form, setForm] = useState({
    customerName: '',
    customerEmail: '',
    phone: '',
    address: '',
    city: '',
    travelDate: '',
    travellers: '1',
  });

  useEffect(() => {
    fetch('/api/payments/config')
      .then(async (response) => {
        if (!response.ok) throw new Error('Could not load payment options.');
        return response.json();
      })
      .then(setPaymentConfig)
      .catch((requestError) => setError(requestError.message));
  }, []);

  useEffect(() => {
    if (checkout && payhereForm.current) payhereForm.current.submit();
  }, [checkout]);

  useEffect(() => {
    if (!orderId) return undefined;
    let active = true;
    let attempts = 0;
    const fetchStatus = () => {
      fetch(`/api/trip-checkouts/${encodeURIComponent(orderId)}`)
        .then(async (response) => {
          const result = await response.json();
          if (!response.ok) throw new Error(result.error || 'Could not load payment status.');
          if (active) setBookingStatus(result);
        })
        .catch((requestError) => {
          if (active) setError(requestError.message);
        });
    };
    fetchStatus();
    const timer = window.setInterval(() => {
      attempts += 1;
      if (attempts >= 10) {
        window.clearInterval(timer);
        return;
      }
      fetchStatus();
    }, 3000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [orderId]);

  if (!trip && !orderId) {
    return (
      <main className="container mx-auto max-w-3xl px-4 py-16">
        <h1 className="text-2xl font-bold">Trip not found</h1>
        <Link to="/explore" className="mt-4 inline-flex items-center gap-2 text-emerald-400">
          <ArrowLeft size={16} /> Back to Explore
        </Link>
      </main>
    );
  }

  const updateForm = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const submitBooking = async (event) => {
    event.preventDefault();
    setError('');
    if (!paymentMethod) {
      setError('Select a payment method to continue.');
      return;
    }
    setSubmitting(true);
    try {
      const response = await fetch('/api/trip-checkouts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tripId: trip.id,
          ...form,
          travellers: Number(form.travellers),
          paymentMethod,
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not start checkout.');
      setCheckout(result);
    } catch (requestError) {
      setError(requestError.message);
      setSubmitting(false);
    }
  };

  if (orderId) {
    const status = bookingStatus?.paymentStatus;
    return (
      <main className="container mx-auto max-w-2xl px-4 py-16">
        <section className="glass rounded-3xl p-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
            {status === 'paid' ? <CheckCircle2 size={32} /> : <LoaderCircle className="animate-spin" size={30} />}
          </div>
          <h1 className="text-3xl font-bold">
            {status === 'paid' ? 'Payment confirmed' : 'Checking payment status'}
          </h1>
          <p className="mt-3 text-text-secondary">
            {bookingStatus
              ? `${bookingStatus.tripTitle} · ${bookingStatus.travelDate} · ${bookingStatus.travellers} traveller(s)`
              : 'Waiting for PayHere to confirm your payment.'}
          </p>
          <p className="mt-2 text-sm text-text-secondary">Order: {orderId}</p>
          {status && status !== 'paid' && status !== 'pending' && (
            <p className="mt-4 text-amber-300">Payment status: {status}. Contact support if your payment was deducted.</p>
          )}
          {status === 'paid' && (
            <p className="mt-4 text-emerald-300">
              LKR {bookingStatus.amount.toLocaleString('en-LK')} payment received.
            </p>
          )}
          <button type="button" onClick={() => navigate('/explore')} className="btn-primary mx-auto mt-7">
            Back to Explore
          </button>
        </section>
      </main>
    );
  }

  const amountPerPerson = Number(trip.price.replace(/[^\d]/g, ''));
  const total = amountPerPerson * Number(form.travellers);
  const availablePaymentMethods = paymentConfig?.methods?.length
    ? paymentConfig.methods
    : paymentMethods;

  return (
    <main className="container mx-auto max-w-6xl px-4 py-12">
      <button
        type="button"
        onClick={() => navigate('/explore')}
        className="mb-6 inline-flex items-center gap-2 text-sm text-text-secondary transition-colors hover:text-emerald-400"
      >
        <ArrowLeft size={17} /> Back to Explore
      </button>

      <div className="grid gap-8 lg:grid-cols-[1.4fr_0.8fr]">
        <section className="glass rounded-3xl p-6 sm:p-8">
          <div className="mb-7">
            <p className="mb-2 text-sm font-bold uppercase tracking-wider text-emerald-400">Trip checkout</p>
            <h1 className="text-3xl font-bold">{trip.title}</h1>
            <p className="mt-2 flex items-center gap-2 text-sm text-text-secondary">
              <MapPin size={16} className="text-emerald-400" /> {trip.location}
            </p>
            {plannerPlan?.duration && (
              <p className="mt-3 text-sm text-emerald-300">
                Planner itinerary · {plannerPlan.duration} days
                {plannerPlan.experienceType ? ` · ${plannerPlan.experienceType}` : ''}
              </p>
            )}
          </div>

          <form onSubmit={submitBooking} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-semibold text-slate-200">
                Full name
                <input required name="customerName" value={form.customerName} onChange={updateForm} autoComplete="name" className="mt-2 w-full rounded-xl border border-white/10 bg-black/25 px-4 py-3 outline-none focus:border-emerald-500" />
              </label>
              <label className="text-sm font-semibold text-slate-200">
                Email
                <input required type="email" name="customerEmail" value={form.customerEmail} onChange={updateForm} autoComplete="email" className="mt-2 w-full rounded-xl border border-white/10 bg-black/25 px-4 py-3 outline-none focus:border-emerald-500" />
              </label>
              <label className="text-sm font-semibold text-slate-200">
                Phone
                <input required type="tel" name="phone" value={form.phone} onChange={updateForm} autoComplete="tel" className="mt-2 w-full rounded-xl border border-white/10 bg-black/25 px-4 py-3 outline-none focus:border-emerald-500" />
              </label>
              <label className="text-sm font-semibold text-slate-200">
                Travel date
                <input required type="date" name="travelDate" value={form.travelDate} onChange={updateForm} min={new Date().toISOString().slice(0, 10)} className="mt-2 w-full rounded-xl border border-white/10 bg-black/25 px-4 py-3 outline-none focus:border-emerald-500" />
              </label>
              <label className="text-sm font-semibold text-slate-200 sm:col-span-2">
                Address
                <input required name="address" value={form.address} onChange={updateForm} autoComplete="street-address" className="mt-2 w-full rounded-xl border border-white/10 bg-black/25 px-4 py-3 outline-none focus:border-emerald-500" />
              </label>
              <label className="text-sm font-semibold text-slate-200">
                City
                <input required name="city" value={form.city} onChange={updateForm} autoComplete="address-level2" className="mt-2 w-full rounded-xl border border-white/10 bg-black/25 px-4 py-3 outline-none focus:border-emerald-500" />
              </label>
              <label className="text-sm font-semibold text-slate-200">
                Travellers
                <select name="travellers" value={form.travellers} onChange={updateForm} className="mt-2 w-full rounded-xl border border-white/10 bg-midnight-900 px-4 py-3 outline-none focus:border-emerald-500">
                  {Array.from({ length: 10 }, (_, index) => index + 1).map((count) => (
                    <option key={count} value={count}>{count} {count === 1 ? 'traveller' : 'travellers'}</option>
                  ))}
                </select>
              </label>
            </div>

            <div className="rounded-2xl border border-white/10 bg-black/20 p-5">
              <h2 className="mb-4 flex items-center gap-2 font-bold">
                <CreditCard size={18} className="text-emerald-400" /> Payment methods
              </h2>
              <p className="mb-3 text-xs text-text-secondary">Choose a method. PayHere securely collects the payment details on its checkout page.</p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {availablePaymentMethods.map((method) => (
                  <label
                    key={method.code}
                    className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-3 text-sm transition-colors ${
                      paymentMethod === method.code
                        ? 'border-emerald-400 bg-emerald-500/15 text-emerald-200'
                        : 'border-white/10 bg-white/5 text-slate-200 hover:border-emerald-500/50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={method.code}
                      checked={paymentMethod === method.code}
                      onChange={() => setPaymentMethod(method.code)}
                      className="accent-emerald-500"
                    />
                    {method.name}
                  </label>
                ))}
              </div>
              {paymentMethod && (
                <p className="mt-3 text-xs text-slate-300">
                  {availablePaymentMethods.find((method) => method.code === paymentMethod)?.name} selected. Continue to PayHere to enter the payment details securely.
                </p>
              )}
              <p className="mt-4 flex items-center gap-2 text-xs text-emerald-300">
                <ShieldCheck size={15} /> Your card or wallet credentials are entered only on PayHere, never stored by this app.
              </p>
            </div>

            {!paymentConfig?.configured && (
              <p className="rounded-xl border border-amber-500/25 bg-amber-500/10 p-4 text-sm text-amber-200">
                PayHere is not configured yet. Add the merchant ID, merchant secret, and a public payment-notification URL to the backend environment before accepting payments.
              </p>
            )}
            {error && <p role="alert" className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-200">{error}</p>}

            <button type="submit" disabled={!paymentConfig?.configured || !paymentMethod || submitting} className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-50">
              {submitting ? <LoaderCircle className="animate-spin" size={18} /> : <CreditCard size={18} />}
              {checkout ? 'Redirecting to PayHere...' : `Pay LKR ${total.toLocaleString('en-LK')}`}
            </button>
          </form>

          {checkout && (
            <form ref={payhereForm} method="post" action={checkout.actionUrl} className="hidden">
              {Object.entries(checkout.paymentData).map(([name, value]) => (
                <input key={name} type="hidden" name={name} value={value} />
              ))}
            </form>
          )}
        </section>

        <aside className="glass h-fit overflow-hidden rounded-3xl">
          <img src={trip.image} alt={trip.title} className="h-56 w-full object-cover" />
          <div className="p-6">
            <h2 className="text-xl font-bold">Booking summary</h2>
            <p className="mt-2 text-sm text-text-secondary">{trip.description}</p>
            <div className="mt-5 space-y-3 border-t border-white/10 pt-5 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-text-secondary">Price per traveller</span>
                <span>{trip.price}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-text-secondary">Travellers</span>
                <span>{form.travellers}</span>
              </div>
              {plannerPlan?.duration && (
                <div className="flex justify-between gap-4">
                  <span className="text-text-secondary">Planned duration</span>
                  <span>{plannerPlan.duration} days</span>
                </div>
              )}
              <div className="flex items-center justify-between border-t border-white/10 pt-4 text-base font-bold">
                <span>Total</span>
                <span className="text-emerald-400">LKR {total.toLocaleString('en-LK')}</span>
              </div>
              {plannerPlan?.customizations?.length > 0 && (
                <p className="mt-4 text-xs text-text-secondary">
                  Your plan: {plannerPlan.customizations.join(', ')}
                </p>
              )}
            </div>
            <p className="mt-4 flex items-center gap-2 text-xs text-text-secondary">
              <CalendarDays size={14} /> Your requested date is confirmed by the trip provider.
            </p>
          </div>
        </aside>
      </div>
    </main>
  );
};

export default TripBookingPage;
