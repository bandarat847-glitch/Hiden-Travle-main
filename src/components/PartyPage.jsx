import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CalendarDays,
  ExternalLink,
  LoaderCircle,
  MapPin,
  Music2,
  Search,
  Ticket,
  Users,
  X,
} from 'lucide-react';

const fallbackParties = [
  {
    id: 1,
    title: 'BYE 2026',
    location: 'The Grand Mountain Hotel Matale',
    date: 'December 30, 2026',
    time: '6:00 PM',
    category: 'Festival',
    price: 2500,
    priceLabel: 'From Rs. 2,500',
    image: 'https://assets.mytickets.lk/images/events/BYE%202026/Untitled%20Design%20(4).jpg-1795876540425.jpeg',
    description: 'A New Year celebration featuring Falan Andrea, CENTIGRADZ and Senanayaka Weraliyadda.',
    lineUp: 'Falan Andrea, CENTIGRADZ, Senanayaka Weraliyadda',
    ticketUrl: 'https://mytickets.lk/events/bye-2026',
  },
  {
    id: 2,
    title: 'NYE Celebrations',
    location: 'Betaz Hiriketiya',
    date: 'December 31, 2026',
    time: '5:00 PM',
    category: 'Beach',
    price: 4500,
    priceLabel: 'From Rs. 4,500',
    image: 'https://assets.mytickets.lk/images/events/NYE%20Celebrations/NYE%20(MyTickets.lk%201080%20x%201080).jpg-1796728490745.jpeg',
    description: 'A coastal New Year celebration with live music and electronic sets at Hiriketiya.',
    lineUp: 'Harmonic Forest, K Logan, Rashen Kahaduwaarachchi',
    ticketUrl: 'https://mytickets.lk/events/nye-celebrations',
  },
  {
    id: 3,
    title: "IBIZA - New Year's Eve",
    location: 'IBIZA Mirissa',
    date: 'December 31, 2026',
    time: '7:00 PM',
    category: 'Beach',
    price: 2000,
    priceLabel: 'From Rs. 2,000',
    image: 'https://assets.mytickets.lk/images/events/IBIZA%20-%20New%20Year\'s%20EVE/WhatsApp%20Image%202026-12-24%20at%209.13.40%20AM-1798093977684.jpeg',
    description: 'A beachside New Year Eve party at IBIZA Mirissa.',
    lineUp: 'Line-up announced by the venue',
    ticketUrl: 'https://mytickets.lk/events/ibiza-new-year-s-eve',
  },
  {
    id: 4,
    title: "The Jungle New Year's Eve",
    location: 'Secret Jungle',
    date: 'December 31, 2026',
    time: '7:00 PM',
    category: 'Festival',
    price: 18000,
    priceLabel: 'Packages from Rs. 18,000',
    image: 'https://assets.mytickets.lk/images/events/The%20Jungle%20New%20Year\'s%20Eve/Gemini_Generated_Image_6cbixl6cbixl6cbi-1793774753902.jfif',
    description: 'A jungle New Year Eve party with general entry and private table packages.',
    lineUp: 'General and VIP packages; line-up on the booking page',
    ticketUrl: 'https://mytickets.lk/events/the-jungle-new-year-s-eve-ner3v',
  },
  {
    id: 5,
    title: 'Claw Nightclub Hiriketiya',
    location: 'Claw Nightclub Hiriketiya',
    date: 'December 31, 2026',
    time: '9:00 PM',
    category: 'Club',
    price: 5000,
    priceLabel: 'Phase One Rs. 5,000',
    image: 'https://assets.mytickets.lk/images/events/Claw%20Nightclub%20Hiriketiya/620680af-0fcb-4bdd-a370-a1c9e92107d9-1798468550162.jpeg',
    description: 'A Secret Jungle Crew nightclub night in Hiriketiya.',
    lineUp: 'Secret Jungle Crew',
    ticketUrl: 'https://mytickets.lk/events/claw-nightclub-hiriketiya',
  },
  {
    id: 6,
    title: 'Secret Jungle Party (January Lineup)',
    location: 'Secret Jungle',
    date: 'January 1, 2027',
    time: '7:00 PM',
    category: 'Festival',
    price: 10000,
    priceLabel: 'From Rs. 10,000',
    image: '/trails/5.jpg',
    description: 'Weekly January Friday party lineup at Secret Jungle. Later January dates are shown on the official booking page.',
    lineUp: 'Friday nights: January 1, 8, 15, 22 and 29',
    ticketUrl: 'https://mytickets.lk/events/secret-jungle-party-january-lineup',
  },
];

const PartyPage = () => {
  const [parties, setParties] = useState(fallbackParties);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [selectedParty, setSelectedParty] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [bookingResult, setBookingResult] = useState(null);
  const [bookingError, setBookingError] = useState('');
  const [isBooking, setIsBooking] = useState(false);

  useEffect(() => {
    const refreshParties = () => {
      fetch('/api/parties?refresh=1')
        .then((response) => {
          if (!response.ok) throw new Error('API unavailable');
          return response.json();
        })
        .then(setParties)
        .catch(() => {
          // Keep the current listings available if the API is offline.
        });
    };

    refreshParties();
    const interval = window.setInterval(refreshParties, 15 * 60 * 1000);
    return () => window.clearInterval(interval);
  }, []);

  const categories = ['All', 'Club', 'Beach', 'Festival'];

  const filteredParties = useMemo(() => {
    const query = search.trim().toLowerCase();
    return parties.filter((party) => {
      const matchesCategory = category === 'All' || party.category === category;
      const matchesSearch =
        !query ||
        party.title.toLowerCase().includes(query) ||
        party.location.toLowerCase().includes(query) ||
        party.category.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [search, category]);

  const openBooking = (party) => {
    setSelectedParty(party);
    setQuantity(1);
    setCustomerName('');
    setCustomerEmail('');
    setBookingResult(null);
    setBookingError('');
  };

  const createBooking = async (event) => {
    event.preventDefault();
    if (!selectedParty) return;

    setIsBooking(true);
    setBookingError('');
    setBookingResult(null);

    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          partyId: selectedParty.id,
          customerName,
          customerEmail,
          quantity,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to create booking');
      setBookingResult(data);
    } catch (error) {
      setBookingError(error.message);
    } finally {
      setIsBooking(false);
    }
  };

  return (
    <main className="container mx-auto pb-16 pt-12">
      <div className="mb-10">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-emerald-500/20 px-4 py-2 text-sm font-bold text-emerald-400">
          <Music2 size={16} />
          Sri Lanka Events
        </div>
        <h1 className="mb-2 text-4xl font-bold">Party</h1>
        <p className="max-w-2xl text-text-secondary">
          Current New Year and January party listings in Sri Lanka. Ticket availability and dates should be confirmed on the official site.
        </p>
      </div>

      <div className="mb-8 flex flex-col gap-4 rounded-2xl border border-white/10 bg-midnight-900/40 p-4 backdrop-blur-xl md:flex-row md:items-center md:justify-between">
        <div className="relative w-full md:max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" size={16} />
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="City or party search..."
            className="w-full rounded-xl bg-black/20 py-3 pl-10 pr-4 text-sm outline-none ring-emerald-500/50 focus:ring-2"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              className={`rounded-full px-4 py-2 text-xs font-bold transition-colors ${
                category === item
                  ? 'bg-emerald-500 text-black'
                  : 'border border-white/10 bg-white/5 text-slate-300 hover:bg-emerald-500/15'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {filteredParties.length === 0 ? (
        <div className="glass rounded-2xl py-16 text-center">
          <Music2 className="mx-auto mb-4 text-text-secondary" size={32} />
          <h2 className="font-bold">No parties found</h2>
          <p className="mt-2 text-sm text-text-secondary">Try another city or category.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredParties.map((party, index) => (
            <motion.article
              key={party.id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.06 }}
              className="glass group overflow-hidden rounded-2xl"
            >
              <div className="relative h-52 overflow-hidden">
                <img
                  src={party.image}
                  alt={party.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/10" />
                <span className="absolute left-4 top-4 rounded-full bg-emerald-500 px-3 py-1 text-xs font-bold text-black">
                  {party.category}
                </span>
              </div>

              <div className="p-5">
                <h2 className="mb-3 text-xl font-bold">{party.title}</h2>

                <div className="mb-2 flex items-center gap-2 text-sm text-slate-300">
                  <MapPin size={15} className="shrink-0 text-emerald-500" />
                  {party.location}
                </div>
                <div className="mb-2 flex items-center gap-2 text-sm text-slate-300">
                  <CalendarDays size={15} className="shrink-0 text-emerald-500" />
                  {party.date}
                </div>
                <p className="mb-4 text-xs text-text-secondary">{party.time}</p>

                <p className="mb-3 text-sm leading-relaxed text-text-secondary">{party.description}</p>
                <p className="mb-5 flex items-start gap-2 text-xs text-slate-300">
                  <Users size={14} className="mt-0.5 shrink-0 text-emerald-400" />
                  {party.lineUp}
                </p>

                <div className="flex items-center justify-between border-t border-white/10 pt-4">
                  <span className="text-xs text-text-secondary">Official ticket listing</span>
                  <button
                    type="button"
                    className="flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-black transition-colors hover:bg-emerald-400"
                    onClick={() => openBooking(party)}
                  >
                    <Ticket size={14} />
                    {party.priceLabel}
                  </button>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      )}

      <AnimatePresence>
        {selectedParty && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setSelectedParty(null);
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 16 }}
              role="dialog"
              aria-modal="true"
              aria-labelledby="booking-title"
              className="glass w-full max-w-lg rounded-3xl p-6"
            >
              <div className="mb-5 flex items-start justify-between gap-4">
                <div>
                  <p className="mb-1 text-xs font-bold uppercase tracking-wider text-emerald-400">Ticket booking</p>
                  <h2 id="booking-title" className="text-2xl font-bold">{selectedParty.title}</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedParty(null)}
                  className="rounded-lg border border-white/10 p-2 text-slate-300 hover:bg-white/10"
                  aria-label="Close booking"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="mb-5 space-y-3 rounded-2xl border border-white/10 bg-black/20 p-4 text-sm">
                <div className="flex items-center gap-2 text-slate-300">
                  <MapPin size={15} className="text-emerald-400" />
                  {selectedParty.location}
                </div>
                <div className="flex items-center gap-2 text-slate-300">
                  <CalendarDays size={15} className="text-emerald-400" />
                  {selectedParty.date} · {selectedParty.time}
                </div>
              </div>

              {bookingResult ? (
                <div className="text-center">
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
                    <Ticket size={26} />
                  </div>
                  <h3 className="mb-2 text-xl font-bold">Booking request saved</h3>
                  <p className="mb-4 text-sm text-text-secondary">
                    {quantity} ticket(s) · Rs. {bookingResult.totalAmount.toLocaleString('en-LK')}
                  </p>
                  <p className="mb-5 rounded-xl border border-white/10 bg-black/20 px-3 py-2 text-xs text-slate-300">
                    Booking ID: {bookingResult.id}
                  </p>
                  <a
                    href={selectedParty.ticketUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3.5 font-bold text-black transition-colors hover:bg-emerald-400"
                  >
                    Complete on MyTickets
                    <ExternalLink size={17} />
                  </a>
                </div>
              ) : (
                <form onSubmit={createBooking}>
                  <div className="mb-5 flex items-center justify-between">
                    <div>
                      <p className="text-sm text-text-secondary">Starting price</p>
                      <p className="font-bold text-emerald-400">Rs. {selectedParty.price.toLocaleString('en-LK')}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                        className="h-9 w-9 rounded-lg border border-white/10 font-bold hover:bg-white/10"
                        aria-label="Decrease quantity"
                      >
                        -
                      </button>
                      <span className="w-6 text-center font-bold">{quantity}</span>
                      <button
                        type="button"
                        onClick={() => setQuantity((value) => Math.min(10, value + 1))}
                        className="h-9 w-9 rounded-lg border border-white/10 font-bold hover:bg-white/10"
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="mb-4 grid gap-3 sm:grid-cols-2">
                    <label className="text-xs font-bold text-slate-300">
                      Name
                      <input
                        type="text"
                        value={customerName}
                        onChange={(event) => setCustomerName(event.target.value)}
                        required
                        className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-3 py-3 text-sm outline-none ring-emerald-500/50 focus:ring-2"
                        placeholder="Full name"
                      />
                    </label>
                    <label className="text-xs font-bold text-slate-300">
                      Email
                      <input
                        type="email"
                        value={customerEmail}
                        onChange={(event) => setCustomerEmail(event.target.value)}
                        required
                        className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-3 py-3 text-sm outline-none ring-emerald-500/50 focus:ring-2"
                        placeholder="you@example.com"
                      />
                    </label>
                  </div>

                  {bookingError && (
                    <p className="mb-4 rounded-xl border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-300">
                      {bookingError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={isBooking}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3.5 font-bold text-black transition-colors hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isBooking ? <LoaderCircle className="animate-spin" size={18} /> : <Ticket size={17} />}
                    {isBooking ? 'Saving booking...' : 'Save booking request'}
                  </button>
                  <p className="mt-3 text-center text-xs text-text-secondary">
                    Payment is completed securely on MyTickets.lk.
                  </p>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
};

export default PartyPage;
