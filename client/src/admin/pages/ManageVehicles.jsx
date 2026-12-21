import CrudManager from './CrudManager';

const CATEGORIES = ['Sedan', 'Family MPV', 'Premium SUV', 'Group Traveller'];

const fields = [
  { name: 'name', label: 'Vehicle name', type: 'text', hint: 'e.g. Toyota Innova Crysta' },
  { name: 'category', label: 'Category', type: 'select', options: CATEGORIES },
  { name: 'seats', label: 'Seating capacity', type: 'text', hint: 'e.g. 6-7 Passengers' },
  { name: 'luggage', label: 'Luggage capacity', type: 'text', hint: 'e.g. 5 Bags' },
  { name: 'ac', label: 'Climate / AC', type: 'text', hint: 'e.g. Climate Control AC' },
  { name: 'idealFor', label: 'Ideal for', type: 'text', hint: 'e.g. Family temple tours & outstation hill trips' },
  { name: 'description', label: 'Description', type: 'textarea' },
  { name: 'image', label: 'Vehicle photo', type: 'image' },
  { name: 'isActive', label: 'Show on website', type: 'checkbox' },
  { name: 'order', label: 'Display order', type: 'number', hint: 'Lower numbers appear first.' },
];

const blank = {
  name: '',
  category: 'Sedan',
  seats: '4 Passengers',
  luggage: '2-3 Bags',
  ac: 'AC & Heater',
  idealFor: '',
  description: '',
  image: { url: '', publicId: '', alt: '' },
  isActive: true,
  order: 0,
};

export default function ManageVehicles() {
  return (
    <CrudManager
      title="Cars & Fleet"
      subtitle="Manage the vehicles displayed on the homepage and services page."
      singular="vehicle"
      path="vehicles"
      fields={fields}
      blank={blank}
      imageFolder="vehicles"
      itemTitle={(v) => v.name}
      itemSubtitle={(v) => `${v.category} · ${v.seats}`}
    />
  );
}
