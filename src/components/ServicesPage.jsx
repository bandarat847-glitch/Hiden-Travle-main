import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BedDouble, CarFront, MapPin, UtensilsCrossed } from 'lucide-react';

const services = [
  {
    title: 'Food',
    description: 'Find restaurants, cafes and local dining options by location.',
    link: '/food',
    icon: UtensilsCrossed,
    color: 'from-orange-500/20 to-amber-500/5',
  },
  {
    title: 'Accommodation',
    description: 'Explore hotels, villas, guesthouses and hostels across Sri Lanka.',
    link: '/accommodation',
    icon: BedDouble,
    color: 'from-sky-500/20 to-cyan-500/5',
  },
  {
    title: 'Vehicle Rentals',
    description: 'Search cars, vans, SUVs, bikes and tuk tuks by location and brand.',
    link: '/rentals',
    icon: CarFront,
    color: 'from-emerald-500/20 to-green-500/5',
  },
];

const ServicesPage = () => (
  <main className="container mx-auto pb-16 pt-12">
    <div className="mb-10 max-w-3xl">
      <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-emerald-500/20 px-4 py-2 text-sm font-bold text-emerald-400">
        <MapPin size={16} />
        Sri Lanka Travel Services
      </div>
      <h1 className="mb-3 text-4xl font-bold">Services</h1>
      <p className="text-text-secondary">
        Choose a service to find options in your destination. Each category opens a dedicated page.
      </p>
    </div>

    <div className="grid gap-6 md:grid-cols-3">
      {services.map(({ title, description, link, icon: Icon, color }, index) => (
        <motion.div
          key={title}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.08 }}
          className={`glass rounded-3xl bg-gradient-to-br ${color} p-7`}
        >
          <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-black/20">
            <Icon size={28} className="text-emerald-400" />
          </div>
          <h2 className="text-2xl font-bold">{title}</h2>
          <p className="mt-3 min-h-14 text-sm leading-relaxed text-text-secondary">{description}</p>
          <Link
            to={link}
            className="mt-6 flex items-center justify-center rounded-xl bg-emerald-500 px-5 py-3 text-sm font-black text-midnight-950 transition hover:bg-emerald-400"
          >
            Explore {title}
          </Link>
        </motion.div>
      ))}
    </div>
  </main>
);

export default ServicesPage;
