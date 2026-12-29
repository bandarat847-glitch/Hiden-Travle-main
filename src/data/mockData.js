/** Local images in /public/trails/{id}.jpg — one unique photo per destination */
const trailImage = (id) => `/trails/${id}.jpg`;

export const hiddenTrails = [
  { id: 1, title: "The Whispering Pines of Knuckles", location: "Knuckles Mountain Range, Matale", description: "A secluded trail through cloud forests and mountain villages in the Knuckles Conservation Area.", tags: ["Eco-friendly", "Culture", "Spiritual"], budgetLevel: "$$$", price: "Rs. 48,000", rating: 4.9, image: trailImage(1), features: ["Local guide", "Village homestay", "Private trail"] },
  { id: 2, title: "Azure Coves of Tangalle", location: "Tangalle, Southern Province", description: "Hidden coves and clear lagoons on Sri Lanka's south coast, reached by traditional fishing boats.", tags: ["Coastal", "Adventure", "Hidden Gems"], budgetLevel: "$$", price: "Rs. 32,000", rating: 4.8, image: trailImage(2), features: ["Snorkeling gear", "Traditional boat trip", "Organic picnic"] },
  { id: 3, title: "Gal Oya Wilderness", location: "Gal Oya National Park, Ampara", description: "Explore forested reservoirs and community conservancies known for elephant encounters and boat safaris.", tags: ["Wildlife", "Sustainable", "Community"], budgetLevel: "$$$", price: "Rs. 56,000", rating: 4.9, image: trailImage(3), features: ["Park guide", "Eco-lodge stay", "Community donation"] },
  { id: 4, title: "Mist Trails of Ella", location: "Ella, Badulla", description: "Walk quiet tea-country paths through cloud forests and village railways in Sri Lanka's hill country.", tags: ["Trekking", "Authentic", "Rural"], budgetLevel: "$", price: "Rs. 18,000", rating: 4.7, image: trailImage(4), features: ["Cooking class", "Tea estate visit", "Homestay"] },
  { id: 5, title: "Horton Plains Silence", location: "Horton Plains, Nuwara Eliya", description: "A cool highland trail across grasslands and waterfalls, away from the busiest visitor hours.", tags: ["Trekking", "Eco-friendly", "Hidden Gems"], budgetLevel: "$$$", price: "Rs. 52,000", rating: 4.8, image: trailImage(5), features: ["Park guide", "Hot spring stop", "Farm-to-table meals"] },
  { id: 6, title: "Wilpattu Star Camp", location: "Wilpattu National Park, Puttalam", description: "Spend the night beneath an open-sky forest canopy with guided drives and local cuisine.", tags: ["Adventure", "Culture", "Spiritual"], budgetLevel: "$$", price: "Rs. 36,000", rating: 4.9, image: trailImage(6), features: ["Safari drive", "Stargazing night", "Traditional feast"] },
  { id: 7, title: "Southern Coast Footpaths", location: "Mirissa to Dikwella", description: "Follow hidden coves and fishing villages along Sri Lanka's southern coastal edge.", tags: ["Coastal", "Sustainable", "Hidden Gems"], budgetLevel: "$$", price: "Rs. 34,000", rating: 4.7, image: trailImage(7), features: ["Surf lesson", "Seafood lunch", "Lighthouse visit"] },
  { id: 8, title: "Sinharaja Rainforest Canopy", location: "Sinharaja Forest Reserve, Rathnapura", description: "Explore protected rainforest trails with guides who know the endemic birds and rare plants.", tags: ["Wildlife", "Eco-friendly", "Sustainable"], budgetLevel: "$$$", price: "Rs. 46,000", rating: 4.8, image: trailImage(8), features: ["Canopy walk", "Bird spotting", "Conservation tour"] },
  { id: 9, title: "Sacred Valley Footpaths", location: "Kandy and the Knuckles foothills", description: "Walk village paths through tea fields and ancient Kandyan-era landscapes with local hosts.", tags: ["Culture", "Trekking", "Community"], budgetLevel: "$$", price: "Rs. 30,000", rating: 4.9, image: trailImage(9), features: ["Village homestay", "Traditional craft demo", "Mountain picnic"] },
  { id: 10, title: "Madu River Backwaters", location: "Madu Ganga, Balapitiya", description: "Paddle narrow mangrove channels, stopping at family gardens and island temples.", tags: ["Eco-friendly", "Culture", "Rural"], budgetLevel: "$", price: "Rs. 16,000", rating: 4.6, image: trailImage(10), features: ["Canoe excursion", "Spice garden tour", "Local chef meal"] },
  { id: 11, title: "Adam's Peak Dawn Circuit", location: "Sri Pada, Ratnapura District", description: "A guided overnight climb to Sri Lanka's sacred summit for sunrise above the cloud forest.", tags: ["Trekking", "Adventure", "Hidden Gems"], budgetLevel: "$$$$", price: "Rs. 68,000", rating: 5.0, image: trailImage(11), features: ["Mountain guide", "Night ascent", "Traditional breakfast"] },
  { id: 12, title: "Hikkaduwa Reef Sanctuary", location: "Hikkaduwa, Southern Province", description: "Snorkel protected reefs and mangrove channels with community rangers preserving marine life.", tags: ["Coastal", "Wildlife", "Sustainable"], budgetLevel: "$$", price: "Rs. 38,000", rating: 4.8, image: trailImage(12), features: ["Reef patrol", "Island trip", "Eco equipment"] }
];

export const tripTypes = ["Relaxation", "Adventure", "Cultural Immersion", "Wildlife Safari", "Coastal Escape"];
export const budgetLevels = ["Rs. 15,000–30,000", "Rs. 30,000–45,000", "Rs. 45,000–60,000", "Rs. 60,000+"];

export const travelBuddies = [
  {
    id: 1,
    name: "Maya Chen",
    destination: "Ella, Sri Lanka",
    dates: "Mar 12 – Mar 22, 2026",
    style: ["Trekking", "Culture", "Eco-friendly"],
    bio: "Slow-travel photographer looking for a hiking partner on monastery trails.",
    match: 92,
    trips: 14,
    avatar: "MC"
  },
  {
    id: 2,
    name: "James Okonkwo",
    destination: "Gal Oya, Sri Lanka",
    dates: "Apr 3 – Apr 10, 2026",
    style: ["Wildlife", "Sustainable", "Community"],
    bio: "Wildlife enthusiast — happy to split ranger fees and share a conservancy stay.",
    match: 88,
    trips: 9,
    avatar: "JO"
  },
  {
    id: 3,
    name: "Sofia Ruiz",
    destination: "Tangalle, Sri Lanka",
    dates: "May 1 – May 8, 2026",
    style: ["Coastal", "Adventure", "Hidden Gems"],
    bio: "Surf beginner seeking a buddy for cliff walks and local seafood spots.",
    match: 85,
    trips: 6,
    avatar: "SR"
  },
  {
    id: 4,
    name: "Arjun Patel",
    destination: "Madu Ganga, Sri Lanka",
    dates: "Jun 5 – Jun 12, 2026",
    style: ["Eco-friendly", "Rural", "Culture"],
    bio: "Want to do a small houseboat route and village homestays off the main canal.",
    match: 90,
    trips: 11,
    avatar: "AP"
  },
  {
    id: 5,
    name: "Elena Kowalski",
    destination: "Horton Plains, Sri Lanka",
    dates: "Jul 14 – Jul 21, 2026",
    style: ["Trekking", "Adventure", "Photography"],
    bio: "Experienced hiker planning hut-to-hut — looking for someone with similar pace.",
    match: 87,
    trips: 22,
    avatar: "EK"
  },
  {
    id: 6,
    name: "Noah Williams",
    destination: "Wilpattu, Sri Lanka",
    dates: "Aug 2 – Aug 7, 2026",
    style: ["Adventure", "Culture", "Spiritual"],
    bio: "Night-sky nerd. Interested in Bedouin camp stays and early-morning desert treks.",
    match: 83,
    trips: 5,
    avatar: "NW"
  },
  {
    id: 7,
    name: "Yuki Tanaka",
    destination: "Knuckles, Sri Lanka",
    dates: "Sep 10 – Sep 18, 2026",
    style: ["Trekking", "Authentic", "Rural"],
    bio: "First time in Sri Lanka — would love a buddy for mountain hikes and village cooking.",
    match: 91,
    trips: 8,
    avatar: "YT"
  },
  {
    id: 8,
    name: "Amara Diallo",
    destination: "Hikkaduwa, Sri Lanka",
    dates: "Oct 4 – Oct 12, 2026",
    style: ["Coastal", "Wildlife", "Sustainable"],
    bio: "Snorkeler focused on reef-safe travel. Splitting boat to a less-visited island.",
    match: 86,
    trips: 7,
    avatar: "AD"
  }
];
