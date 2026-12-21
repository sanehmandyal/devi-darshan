import CrudManager from './CrudManager';

const fields = [
  { name: 'name', label: 'Destination name', type: 'text' },
  { name: 'category', label: 'Category', type: 'select', options: ['Pilgrimage', 'Sightseeing', 'Nearby'] },
  { name: 'location', label: 'Location', type: 'text', hint: 'e.g. Bharwain, Una district, Himachal Pradesh' },
  { name: 'shortDescription', label: 'Short description', type: 'text', hint: 'Max 280 characters.' },
  { name: 'description', label: 'Full description', type: 'textarea', hint: 'Only verified facts, please.' },
  { name: 'mapQuery', label: 'Google Maps search text', type: 'text', hint: 'Used for the "Map" link, e.g. "Chintpurni Temple, Himachal Pradesh".' },
  { name: 'image', label: 'Destination photo', type: 'image', credit: true },
  { name: 'isActive', label: 'Show on website', type: 'checkbox' },
  { name: 'order', label: 'Display order', type: 'number' },
];
const blank = { name: '', category: 'Pilgrimage', location: '', shortDescription: '', description: '', mapQuery: '', image: { url: '', publicId: '', alt: '', credit: '' }, isActive: true, order: 0 };

export default function ManageDestinations() {
  return <CrudManager title="Destinations" subtitle="Temples and places shown on the Pilgrimage and Destinations pages." singular="destination" path="destinations" fields={fields} blank={blank} imageFolder="destinations" itemTitle={(d) => d.name} itemSubtitle={(d) => `${d.category}${d.location ? ` · ${d.location}` : ''}`} />;
}
