import React, { useMemo, useState } from 'react';
import { BedDouble, ExternalLink, MapPin, Search } from 'lucide-react';

const accommodationListings = [
  { id: 1, name: 'Cinnamon Grand Colombo', location: 'Colombo', type: 'Hotel', provider: 'Cinnamon Hotels', url: 'https://www.cinnamonhotels.com/cinnamongrandcolombo' },
  { id: 2, name: 'Kandy House', location: 'Kandy', type: 'Villa', provider: 'The Kandy House', url: 'https://thekandyhouse.com/' },
  { id: 3, name: 'Earls Regency', location: 'Kandy', type: 'Hotel', provider: 'Aitken Spence Hotels', url: 'https://aitkenspencehotels.com/earlsregency/' },
  { id: 4, name: 'Jetwing Yala', location: 'Hambantota', type: 'Resort', provider: 'Jetwing Hotels', url: 'https://www.jetwinghotels.com/jetwingyala/' },
  { id: 5, name: 'Fort Bazaar', location: 'Galle', type: 'Boutique Hotel', provider: 'Teardrop Hotels', url: 'https://teardrop-hotels.com/fort-bazaar/' },
  { id: 6, name: 'Ella Flower Garden Resort', location: 'Ella', type: 'Resort', provider: 'Official listing', url: 'https://www.tripadvisor.com/Hotels-g616035-Ella_Uva_Province-Hotels.html' },
  { id: 7, name: 'Jetwing Jaffna', location: 'Jaffna', type: 'Hotel', provider: 'Jetwing Hotels', url: 'https://www.jetwinghotels.com/jetwingjaffna/' },
  { id: 8, name: 'Heritance Kandalama', location: 'Dambulla', type: 'Resort', provider: 'Aitken Spence Hotels', url: 'https://www.heritancehotels.com/kandalama/' },
  { id: 9, name: 'Grand Holiday Resort', location: 'Nuwara Eliya', type: 'Hotel', provider: 'Official listing', url: 'https://www.tripadvisor.com/Hotels-g608524-Nuwara_Eliya_Nuwara_Eliya_District_Central_Province-Hotels.html' },
];

const locations = ['All', 'Colombo', 'Kandy', 'Galle', 'Ella', 'Jaffna', 'Hambantota', 'Dambulla', 'Nuwara Eliya'];

const AccommodationPage = () => {
  const [location, setLocation] = useState('All');
  const [search, setSearch] = useState('');
  const listings = useMemo(() => {
    const query = search.trim().toLower();
    return accommodationListings.filter((item) =>
      (location === 'All' || item.location === location) &&
      (!query || `${item.name} ${item.location} ${item.type}`.toLowerCase().includes(query))
    );
  }, [location, search]);

  return (
    <main className="container mx-auto pb-16 pt-12">
      <div className="mb-8 max-w-3xl">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-sky-500/20 px-4 py-2 text-sm font-bold text-sky-400">
          <BedDouble size={16} /> Sri Lanka Accommodation
        </div>
        <h1 className="mb-3 text-4xl font-bold">Find Accommodation</h1>
        <p className="text-text-secondary">Explore hotels, villas, resorts and guesthouses by destination.</p>
      </div>

      <div className="glass mb-8 grid gap-3 rounded-2xl p-4 md:grid-cols-[1fr_220px]">
        <label className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/20 px-4">
          <Search size={18} className="text-sky-400" />
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search hotel or accommodation" className="w-full bg-transparent py-3 outline-none" />
        </label>
        <select value={location} onChange={(event) => setLocation(event.target.value)} className="rounded-xl border border-white/10 bg-midnight-900 px-4 py-3 outline-none">
          {locations.map((item) => <option key={item} value={item}>{item === 'All' ? 'All locations' : item}</option>)}
        </select>
      </div>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {listings.map((item) => (
          <article key={item.id} className="glass rounded-3xl p-6">
            <p className="text-xs font-bold uppercase tracking-wider text-sky-400">{item.type}</p>
            <h2 className="mt-2 text-xl font-bold">{item.name}</h2>
            <p className="mt-3 flex items-center gap-2 text-sm text-text-secondary"><MapPin size={16} /> {item.location}, Sri Lanka</p>
            <p className="mt-2 text-xs text-text-secondary">{item.provider}</p>
            <a href={item.url} target="_blank" rel="noreferrer" className="mt-5 flex items-center justify-between rounded-xl border border-sky-400/30 px-4 py-3 text-sm font-bold text-sky-300 hover:bg-sky-500 hover:text-midnight-950">
              View accommodation <ExternalLink size={16} />
            </a>
          </article>
        ))}
      </div>
    </main>
  );
};

export default AccommodationPage;
