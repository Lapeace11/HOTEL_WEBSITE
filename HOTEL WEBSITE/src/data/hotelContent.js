export const sampleRooms = [
  {
    name: 'Standard Room',
    description: 'A serene retreat with refined finishes and everything needed for a restful stay.',
    price: 280,
    guests: 2,
    beds: 'King bed',
    image: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=900&q=85',
  },
  {
    name: 'Deluxe Room',
    description: 'Elevated comfort with generous living space and views across the city gardens.',
    price: 420,
    guests: 3,
    beds: 'King bed',
    image: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=900&q=85',
  },
  {
    name: 'Executive Suite',
    description: 'Thoughtfully designed for sophisticated stays, with a separate lounge and workspace.',
    price: 680,
    guests: 4,
    beds: 'King bed',
    image: 'https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=900&q=85',
  },
  {
    name: 'Presidential Suite',
    description: 'Our signature residence, pairing expansive interiors with exceptional private service.',
    price: 1250,
    guests: 6,
    beds: 'Two bedrooms',
    image: 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=900&q=85',
  },
];

export const facilities = [
  ['Swimming Pool', 'An infinity pool framed by landscaped terraces.', 'water'],
  ['Restaurant', 'Seasonal dining shaped by local ingredients.', 'restaurant'],
  ['Fitness Centre', 'A fully equipped studio open around the clock.', 'fitness'],
  ['Spa and Wellness', 'Restorative rituals delivered with a personal touch.', 'spa'],
  ['Free Wi-Fi', 'Fast, secure connectivity throughout the hotel.', 'wifi'],
  ['Conference Rooms', 'Elegant, flexible spaces for memorable gatherings.', 'conference'],
];

export const gallery = [
  ['https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1100&q=85', 'Hotel exterior'],
  ['https://images.unsplash.com/photo-1596436889106-be35e843f974?auto=format&fit=crop&w=900&q=85', 'Guest suite'],
  ['https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=900&q=85', 'Swimming pool'],
  ['https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=900&q=85', 'Restaurant'],
  ['https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=900&q=85', 'Hotel interior'],
];

export const reasonsToStay = [
  ['Premium accommodation', 'Elegant spaces designed for comfort and calm.'],
  ['Excellent customer service', 'Attentive hospitality, available whenever you need us.'],
  ['Comfortable rooms', 'Exceptional beds and considered amenities throughout.'],
  ['Secure reservations', 'A simple, reliable booking experience.'],
  ['Great hospitality', 'Genuine warmth in every welcome and farewell.'],
];

export const testimonials = [
  ['Elena R.', 'From arrival to farewell, every detail felt effortless. The suite was beautiful and the team made us feel genuinely cared for.'],
  ['Marcus T.', 'One of the finest city stays I have experienced. Exceptional dining, a peaceful room, and truly memorable service.'],
  ['Sophia & Liam', 'Our celebration was made extraordinary. We arrived as guests and left already planning our next visit.'],
];

export function formatRoom(room, index = 0) {
  const sample = sampleRooms.find((item) => item.name === room.name) || sampleRooms[index % sampleRooms.length];
  return {
    ...room,
    id: room._id || room.id || null,
    guests: room.capacity || room.guests,
    beds: room.beds || room.facilities?.[0] || sample.beds,
    image: room.images?.[0] || room.image || sample.image,
  };
}
