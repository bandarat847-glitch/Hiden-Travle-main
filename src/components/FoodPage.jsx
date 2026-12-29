import React, { useMemo, useState } from 'react';
import { ExternalLink, MapPin, Search, UtensilsCrossed } from 'lucide-react';

const foodListings = [
  { id: 1, name: 'Ministry of Crab', location: 'Colombo', type: 'Seafood', provider: 'Official website', url: 'https://ministryofcrab.com/' },
  { id: 2, name: 'Nuga Gama', location: 'Colombo', type: 'Sri Lankan', provider: 'Official website', url: 'https://www.cinnamonhotels.com/cinnamongrandcolombo/dining/nuga-gama' },
  { id: 3, name: 'The Kandy House', location: 'Kandy', type: 'Sri Lankan', provider: 'Official website', url: 'https://thekandyhouse.com/dining/' },
  { id: 4, name: 'The Pavilion Restaurant', location: 'Kandy', type: 'Local & International', provider: 'Official website', url: 'https://www.tripadvisor.com/Restaurants-g304138-Kandy_Kandy_District_Central_Province.html' },
  { id: 5, name: 'Fortaleza Restaurant', location: 'Galle', type: 'Local & International', provider: 'Official website', url: 'https://www.tripadvisor.com/Restaurants-g297896-Galle_Galle_District_Southern_Province.html' },
  { id: 6, name: 'Curry Pot', location: 'Ella', type: 'Sri Lankan', provider: 'Booking page', url: 'https://www.tripadvisor.com/Restaurants-g616035-Ella_Uva_Province.html' },
  { id: 7, name: 'Taj Samudra Dining', location: 'Colombo', type: 'Fine Dining', provider: 'Official website', url: 'https://tajhotels.com/en-in/taj/taj-samudra-colombo/dining/' },
  { id: 8, name: 'Jetwing Jaffna Dining', location: 'Jaffna', type: 'Northern Cuisine', provider: 'Official website', url: 'https://www.jetwinghotels.com/jetwingjaffna/dining/' },
];

const locations = ['All', 'Colombo', 'Kandy', 'Galle', 'Ella', 'Jaffna'];

const FoodPage = () => {
  const [location, setLocation] = useState('All');
  const [search, setSearch] = useState('');
  const listings = useMemo(() => {
    const query = search.trim().toLowerCase();
    return foodListings.filter((item) =>
      (location === 'All' || item.location === location) &&
      (!query || `${item.name} ${item.location} ${item.type}`.toLowerCase().includes(query))
    );
  }, [location, search]);

  return (
    <main className="container mx-auto pb-16 pt-12">
      <div className="mb-8 max-w-3xl">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-orange-500/20 px-4 py-2 text-sm font-bold text-orange-400">
          <UtensilsCrossed size={16} /> Sri Lanka Food
        </div>
        <h1 className="mb-3 text-4xl font-bold">Find Food</h1>
        <p className="text-text-secondary">Discover restaurants and dining places across Sri Lanka.</p>
      </div>

      <div className="glass mb-8 grid gap-3 rounded-2xl p-4 md:grid-cols-[1fr_220px]">
        <label className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/20 px-4">
          <Search size={18} className="text-orange-400" />
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search restaurant or cuisine" className="w-full bg-transparent py-3 outline-none" />
        </label>
        <select value={location} onChange={(event) => setLocation(event.target.value)} className="rounded-xl border border-white/10 bg-midnight-900 px-4 py-3 outline-none">
          {locations.map((item) => <option key={item} value={item}>{item === 'All' ? 'All locations' : item}</option>)}
        </select>
      </div>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {listings.map((item) => (
          <article key={item.id} className="glass rounded-3xl p-6">
            <p className="text-xs font-bold uppercase tracking-wider text-orange-400">{item.type}</p>
            <h2 className="mt-2 text-xl font-bold">{item.name}</h2>
            <p className="mt-3 flex items-center gap-2 text-sm text-text-secondary"><MapPin size={16} /> {item.location}, Sri Lanka</p>
            <a href={item.url} target="_blank" rel="noreferrer" className="mt-5 flex items-center justify-between rounded-xl border border-orange-400/30 px-4 py-3 text-sm font-bold text-orange-300 hover:bg-orange-500 hover:text-midnight-950">
              View dining options <ExternalLink size={16} />
            </a>
          </article>
        ))}
      </div>
    </main>
  );
};

export default FoodPage;
