import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bike,
  BusFront,
  CalendarDays,
  CarFront,
  ExternalLink,
  MapPin,
  Search,
  ShieldCheck,
  Truck,
  X,
} from 'lucide-react';

const rentals = [
  {
    id: 1,
    name: 'Suzuki Wagon R',
    brand: 'Suzuki',
    category: 'Car',
    location: 'Colombo',
    provider: 'Sri Lanka Car Rentals',
    price: 'From US$ 90/day',
    details: '2018 · 998cc · Automatic · 4–5 passengers',
    image: 'https://srilankacarrentals.com/wp-content/uploads/2021/12/Suzuki-Wagon-R-Stingray.jpg',
    url: 'https://srilankacarrentals.com/product/suzuki-wagon-r/',
  },
  {
    id: 2,
    name: 'Suzuki Wagon R Stingray',
    brand: 'Suzuki',
    category: 'Car',
    location: 'Colombo',
    provider: 'Sri Lanka Car Rentals',
    price: 'From US$ 100/day',
    details: '2018 · 998cc · Automatic · Petrol',
    image: 'https://srilankacarrentals.com/wp-content/uploads/2025/04/2019-suzuki-wagon-r-review.jpg',
    url: 'https://srilankacarrentals.com/product/suzuki-wagon-r-stingray/',
  },
  {
    id: 3,
    name: 'Toyota Prius',
    brand: 'Toyota',
    category: 'Car',
    location: 'Colombo',
    provider: 'Malkey Rent A Car',
    coverage: ['Colombo', 'Negombo', 'Galle', 'Kandy', 'Matale', 'Nuwara Eliya', 'Ella', 'Anuradhapura', 'Jaffna'],
    price: 'Request a quote',
    details: 'Hybrid sedan · Chauffeur or self-drive · Airport transfers',
    image: 'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=900&q=80',
    url: 'https://www.malkey.lk/fleet',
  },
  {
    id: 4,
    name: 'Toyota KDH Hiace',
    brand: 'Toyota',
    category: 'Car',
    location: 'Colombo',
    provider: 'A-Z Car Rental',
    price: 'Request a quote',
    details: '9–14 seater van · Air-conditioned · Chauffeur available',
    image: 'https://images.unsplash.com/photo-1550355291-bbee04a92027?auto=format&fit=crop&w=900&q=80',
    url: 'https://azcarrent.com/vehicle',
  },
  {
    id: 5,
    name: 'Honda Dio',
    brand: 'Honda',
    category: 'Bike',
    location: 'Kandy',
    provider: 'Rides on Rent',
    price: 'View daily rates',
    details: 'Scooter · 110cc · Automatic · Daily rental',
    image: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=900&q=80',
    url: 'https://ridesonrent.com/scooter-rental/',
  },
  {
    id: 6,
    name: 'TVS Scooty',
    brand: 'TVS',
    category: 'Bike',
    location: 'Colombo',
    provider: 'Bikenet',
    price: 'View daily rates',
    details: 'Scooter · 100–125cc · Automatic',
    image: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=900&q=80',
    url: 'https://bikenet.lk/collections/scooters',
  },
  {
    id: 7,
    name: 'Piaggio Ape Tuk Tuk',
    brand: 'Piaggio',
    category: 'Tuk Tuk',
    location: 'Colombo',
    provider: 'Tuk Tuk Rental',
    price: 'View daily rates',
    details: 'Self-drive tuk tuk · Touring routes · Insurance guidance',
    image: 'https://images.unsplash.com/photo-1586511925558-a4c6376fe65f?auto=format&fit=crop&w=900&q=80',
    url: 'https://tuktukrental.com/sri-lanka/',
  },
  {
    id: 8,
    name: 'Bajaj RE Tuk Tuk',
    brand: 'Bajaj',
    category: 'Tuk Tuk',
    location: 'Kandy',
    provider: 'Tuk Tuk Rental',
    price: 'View daily rates',
    details: 'Touring tuk tuk · Guided and self-drive options',
    image: 'https://images.unsplash.com/photo-1597149961735-5e6d13bff3d4?auto=format&fit=crop&w=900&q=80',
    url: 'https://tuktukrental.com/sri-lanka/',
  },
  {
    id: 9,
    name: 'Nissan Caravan',
    brand: 'Nissan',
    category: 'Van',
    location: 'Colombo',
    provider: 'Malkey Rent A Car',
    price: 'Request a quote',
    details: 'Passenger van · 10–14 seats · Chauffeur service',
    image: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=900&q=80',
    url: 'https://www.malkey.lk/fleet',
  },
  {
    id: 10,
    name: 'Toyota Alphard',
    brand: 'Toyota',
    category: 'Van',
    location: 'Negombo',
    provider: 'Kings Rent A Car',
    price: 'Request a quote',
    details: 'Luxury MPV · 6–7 seats · Airport and tour transfers',
    image: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=900&q=80',
    url: 'https://www.kingsrentacar.com/',
  },
  {
    id: 11,
    name: 'Toyota Prado',
    brand: 'Toyota',
    category: 'SUV',
    location: 'Galle',
    provider: 'Riyasewana Rentals',
    price: 'Check listing',
    details: '4x4 SUV · Hill country and safari routes',
    image: 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=900&q=80',
    url: 'https://riyasewana.com/search/results?vehical_type=SUV&brand=Toyota',
  },
  {
    id: 12,
    name: 'Kia Carnival',
    brand: 'Kia',
    category: 'Van',
    location: 'Galle',
    provider: 'Riyasewana Rentals',
    price: 'Check listing',
    details: 'Premium passenger van · Family tours · 7–8 seats',
    image: 'https://images.unsplash.com/photo-1566933293069-b55c7f326dd4?auto=format&fit=crop&w=900&q=80',
    url: 'https://riyasewana.com/search/results?vehical_type=Van&brand=Kia',
  },
  {
    id: 13,
    name: 'Toyota Vitz',
    brand: 'Toyota',
    category: 'Car',
    location: 'Kandy',
    provider: 'Malkey Rent A Car',
    coverage: ['Colombo', 'Negombo', 'Galle', 'Kandy', 'Matale', 'Nuwara Eliya', 'Ella', 'Anuradhapura', 'Jaffna'],
    price: 'Request a quote',
    details: 'Compact self-drive or chauffeur car · Kandy and Central Province',
    image: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=900&q=80',
    url: 'https://www.malkey.lk/fleet',
  },
  {
    id: 14,
    name: 'Toyota Axio',
    brand: 'Toyota',
    category: 'Car',
    location: 'Kandy',
    provider: 'Kings Rent A Car',
    price: 'Request a quote',
    details: 'Economy sedan · Kandy city and airport delivery',
    image: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=900&q=80',
    url: 'https://www.kingsrentacar.com/',
  },
  {
    id: 15,
    name: 'Honda Fit',
    brand: 'Honda',
    category: 'Car',
    location: 'Kandy',
    provider: 'Malkey Rent A Car',
    coverage: ['Colombo', 'Negombo', 'Galle', 'Kandy', 'Matale', 'Nuwara Eliya', 'Ella', 'Anuradhapura', 'Jaffna'],
    price: 'Request a quote',
    details: 'Compact hatchback · Hill-country suitable · Automatic',
    image: 'https://images.unsplash.com/photo-1550355291-bbee04a92027?auto=format&fit=crop&w=900&q=80',
    url: 'https://www.malkey.lk/fleet',
  },
  {
    id: 16,
    name: 'Toyota KDH Hiace',
    brand: 'Toyota',
    category: 'Van',
    location: 'Kandy',
    provider: 'Kings Rent A Car',
    coverage: ['Colombo', 'Negombo', 'Galle', 'Kandy', 'Matale', 'Nuwara Eliya', 'Ella', 'Anuradhapura', 'Jaffna'],
    price: 'Request a quote',
    details: '12–14 passenger van · Chauffeur · Kandy to island-wide tours',
    image: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=900&q=80',
    url: 'https://www.kingsrentacar.com/',
  },
  {
    id: 17,
    name: 'Bajaj Boxer / CT',
    brand: 'Bajaj',
    category: 'Bike',
    location: 'Kandy',
    provider: 'Rides on Rent',
    price: 'View daily rates',
    details: 'Motorcycle · Hill roads · Helmet and local rental terms',
    image: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=900&q=80',
    url: 'https://ridesonrent.com/',
  },
  {
    id: 18,
    name: 'Toyota Land Cruiser',
    brand: 'Toyota',
    category: 'SUV',
    location: 'Kandy',
    provider: 'Malkey Rent A Car',
    coverage: ['Colombo', 'Negombo', 'Galle', 'Kandy', 'Matale', 'Nuwara Eliya', 'Ella', 'Anuradhapura', 'Jaffna'],
    price: 'Request a quote',
    details: '4x4 SUV · Family travel and safari routes · Chauffeur options',
    image: 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=900&q=80',
    url: 'https://www.malkey.lk/fleet',
  },
];

const categories = [
  { name: 'All', icon: Truck },
  { name: 'Car', icon: CarFront },
  { name: 'Bike', icon: Bike },
  { name: 'Tuk Tuk', icon: BusFront },
  { name: 'Van', icon: BusFront },
  { name: 'SUV', icon: Truck },
];

const locations = [
  'All', 'Colombo', 'Gampaha', 'Kalutara', 'Kandy', 'Matale', 'Nuwara Eliya',
  'Galle', 'Matara', 'Hambantota', 'Jaffna', 'Kilinochchi', 'Mannar',
  'Vavuniya', 'Mullaitivu', 'Batticaloa', 'Ampara', 'Trincomalee',
  'Kurunegala', 'Puttalam', 'Anuradhapura', 'Polonnaruwa', 'Badulla',
  'Monaragala', 'Ratnapura', 'Kegalle', 'Negombo', 'Ella', 'Dambulla',
];
const brands = ['All', 'Suzuki', 'Toyota', 'Honda', 'TVS', 'Piaggio', 'Bajaj', 'Nissan', 'Kia'];

const VehicleRentalPage = () => {
  const [category, setCategory] = useState('All');
  const [location, setLocation] = useState('All');
  const [brand, setBrand] = useState('All');
  const [search, setSearch] = useState('');
  const [selectedRental, setSelectedRental] = useState(null);
  const [pickupLocation, setPickupLocation] = useState('');
  const [pickupDate, setPickupDate] = useState('');
  const [duration, setDuration] = useState(1);

  const filteredRentals = useMemo(() => {
    const query = search.trim().toLowerCase();
    const matchesLocation = (rental) =>
      location === 'All' ||
      rental.location === location ||
      (rental.coverage || []).includes(location);

    return rentals.filter((rental) => {
      const matchesCategory = category === 'All' || rental.category === category;
      const matchesBrand = brand === 'All' || rental.brand === brand;
      const matchesSearch =
        !query ||
        [rental.name, rental.brand, rental.provider, rental.location, rental.details]
          .join(' ')
          .toLowerCase()
          .includes(query);
      return matchesCategory && matchesLocation(rental) && matchesBrand && matchesSearch;
    });
  }, [category, location, brand, search]);

  return (
    <main className="container mx-auto pb-16 pt-12">
      <div className="mb-8 max-w-3xl">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-emerald-500/20 px-4 py-2 text-sm font-bold text-emerald-400">
          <ShieldCheck size={16} />
          Sri Lanka Vehicle Rentals
        </div>
        <h1 className="mb-3 text-4xl font-bold">Rent a Vehicle</h1>
        <p className="text-text-secondary">
          Compare cars, vans, SUVs, bikes and tuk tuks across popular Sri Lankan travel locations.
          Rates and availability must be confirmed on the provider's official booking page.
        </p>
      </div>

      <div className="glass mb-8 rounded-2xl p-4">
        <div className="grid gap-3 md:grid-cols-[1fr_180px_180px]">
          <label className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/20 px-4">
            <Search size={18} className="text-emerald-400" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search vehicle, provider or location"
              className="w-full bg-transparent py-3 outline-none"
            />
          </label>
          <select
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            className="rounded-xl border border-white/10 bg-midnight-900 px-4 py-3 outline-none"
          >
            {locations.map((item) => (
              <option key={item} value={item}>{item === 'All' ? 'All locations' : item}</option>
            ))}
          </select>
          <select
            value={brand}
            onChange={(event) => setBrand(event.target.value)}
            className="rounded-xl border border-white/10 bg-midnight-900 px-4 py-3 outline-none"
          >
            {brands.map((item) => (
              <option key={item} value={item}>{item === 'All' ? 'All brands' : item}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="hide-scrollbar mb-8 flex gap-3 overflow-x-auto">
        {categories.map(({ name, icon: Icon }) => (
          <button
            key={name}
            type="button"
            onClick={() => setCategory(name)}
            className={`flex min-w-max items-center gap-2 rounded-xl border px-4 py-3 text-sm font-bold transition ${
              category === name
                ? 'border-emerald-500 bg-emerald-500 text-midnight-950'
                : 'border-white/10 bg-white/5 text-slate-300 hover:border-emerald-500/40'
            }`}
          >
            <Icon size={18} />
            {name}
          </button>
        ))}
      </div>

      {filteredRentals.length === 0 ? (
        <div className="glass rounded-2xl py-16 text-center">
          <p className="text-lg font-bold">No rentals match this filter</p>
          <button
            type="button"
            onClick={() => {
              setCategory('All');
              setLocation('All');
              setBrand('All');
              setSearch('');
            }}
            className="mt-5 rounded-xl border border-emerald-500/40 px-5 py-3 text-sm font-bold text-emerald-400"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredRentals.map((rental, index) => (
            <motion.article
              key={rental.id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(index * 0.05, 0.35) }}
              className="glass overflow-hidden rounded-3xl"
            >
              <div className="relative h-52 bg-slate-900">
                <img
                  src={rental.image}
                  alt={rental.name}
                  className="h-full w-full object-cover"
                  onError={(event) => {
                    event.currentTarget.style.display = 'none';
                  }}
                />
                <div className="absolute left-4 top-4 rounded-full bg-black/70 px-3 py-1.5 text-xs font-bold backdrop-blur">
                  {rental.category}
                </div>
                <div className="absolute bottom-4 left-4 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-black text-midnight-950">
                  {rental.brand}
                </div>
              </div>
              <div className="p-5">
                <p className="mb-1 text-xs font-bold uppercase tracking-wider text-emerald-400">
                  {rental.provider}
                </p>
                <h2 className="text-xl font-bold">{rental.name}</h2>
                <div className="mt-3 flex items-center gap-2 text-sm text-text-secondary">
                  <MapPin size={16} className="text-emerald-400" />
                  {rental.location}, Sri Lanka
                </div>
                <p className="mt-3 min-h-10 text-sm text-text-secondary">{rental.details}</p>
                <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/10 pt-4">
                  <p className="text-sm font-bold text-emerald-400">{rental.price}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedRental(rental);
                      setPickupLocation(rental.location);
                    }}
                    className="flex items-center gap-2 rounded-xl border border-emerald-500/40 px-4 py-2.5 text-sm font-bold text-emerald-400 transition hover:bg-emerald-500 hover:text-midnight-950"
                  >
                    Rent this {rental.brand}
                    <ExternalLink size={15} />
                  </button>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      )}

      <AnimatePresence>
        {selectedRental && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
            onClick={() => setSelectedRental(null)}
          >
            <motion.div
              initial={{ scale: 0.96, y: 18 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.96, y: 18 }}
              className="glass max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl p-6"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="mb-5 flex items-start justify-between gap-4">
                <div>
                  <p className="mb-1 text-xs font-bold uppercase tracking-wider text-emerald-400">
                    {selectedRental.brand} · {selectedRental.category}
                  </p>
                  <h2 className="text-2xl font-bold">{selectedRental.name}</h2>
                  <p className="mt-1 text-sm text-text-secondary">{selectedRental.provider}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedRental(null)}
                  className="rounded-lg border border-white/10 p-2 text-text-secondary hover:text-white"
                  aria-label="Close"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="mb-5 flex gap-4 rounded-2xl border border-white/10 bg-black/20 p-3">
                <img
                  src={selectedRental.image}
                  alt={selectedRental.name}
                  className="h-24 w-28 rounded-xl object-cover"
                />
                <div className="py-1">
                  <p className="font-bold text-emerald-400">{selectedRental.price}</p>
                  <p className="mt-2 text-sm text-text-secondary">{selectedRental.details}</p>
                </div>
              </div>

              <div className="grid gap-4">
                <label className="grid gap-2 text-sm font-bold">
                  Pickup location
                  <span className="flex items-center gap-2 rounded-xl border border-white/10 bg-midnight-900 px-3">
                    <MapPin size={17} className="text-emerald-400" />
                    <select
                      value={pickupLocation}
                      onChange={(event) => setPickupLocation(event.target.value)}
                      className="w-full bg-transparent py-3 outline-none"
                    >
                      {locations.filter((item) => item !== 'All').map((item) => (
                        <option key={item} value={item}>{item}</option>
                      ))}
                    </select>
                  </span>
                </label>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="grid gap-2 text-sm font-bold">
                    Pickup date
                    <span className="flex items-center gap-2 rounded-xl border border-white/10 bg-midnight-900 px-3">
                      <CalendarDays size={17} className="text-emerald-400" />
                      <input
                        type="date"
                        value={pickupDate}
                        min={new Date().toISOString().split('T')[0]}
                        onChange={(event) => setPickupDate(event.target.value)}
                        className="w-full bg-transparent py-3 outline-none"
                        required
                      />
                    </span>
                  </label>

                  <label className="grid gap-2 text-sm font-bold">
                    Duration
                    <select
                      value={duration}
                      onChange={(event) => setDuration(Number(event.target.value))}
                      className="rounded-xl border border-white/10 bg-midnight-900 px-3 py-3 outline-none"
                    >
                      {[1, 2, 3, 5, 7, 14, 30].map((days) => (
                        <option key={days} value={days}>{days} {days === 1 ? 'day' : 'days'}</option>
                      ))}
                    </select>
                  </label>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  const separator = selectedRental.url.includes('?') ? '&' : '?';
                  const providerUrl =
                    `${selectedRental.url}${separator}` +
                    `location=${encodeURIComponent(pickupLocation)}` +
                    `&vehicle=${encodeURIComponent(selectedRental.name)}` +
                    `&date=${encodeURIComponent(pickupDate)}` +
                    `&days=${duration}`;
                  window.open(providerUrl, '_blank', 'noopener,noreferrer');
                }}
                disabled={!pickupLocation || !pickupDate}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3.5 text-sm font-black text-midnight-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Continue to {selectedRental.provider}
                <ExternalLink size={17} />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
};

export default VehicleRentalPage;
