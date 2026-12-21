import CrudManager from './CrudManager';
import { TRIP_TYPES } from '../../utils/format';

const ICONS = ['Car', 'MapPin', 'Route', 'Mountain', 'ArrowRight', 'Repeat', 'Landmark', 'Users', 'Plane', 'Compass'];
const fields = [
  { name: 'title', label: 'Service name', type: 'text' },
  { name: 'shortDescription', label: 'Short description', type: 'text', hint: 'Shown on cards (max 240 characters).' },
  { name: 'description', label: 'Full description', type: 'textarea' },
  { name: 'tripType', label: 'Booking trip type', type: 'select', options: [{ value: '', label: 'None' }, ...TRIP_TYPES], hint: 'Pre-selects this trip type on the booking form.' },
  { name: 'icon', label: 'Icon', type: 'select', options: ICONS },
  { name: 'image', label: 'Service image', type: 'image' },
  { name: 'availabilityConfirmed', label: 'Availability confirmed', type: 'checkbox', hint: 'Tick only once you are sure you offer this service. Unticked services show "Enquire for availability".' },
  { name: 'isActive', label: 'Show on website', type: 'checkbox' },
  { name: 'order', label: 'Display order', type: 'number', hint: 'Lower numbers appear first.' },
];
const blank = { title: '', shortDescription: '', description: '', tripType: '', icon: 'Car', image: { url: '', publicId: '', alt: '' }, availabilityConfirmed: false, isActive: true, order: 0 };

export default function ManageServices() {
  return <CrudManager title="Services" subtitle="Taxi service categories shown on the website." singular="service" path="services" fields={fields} blank={blank} imageFolder="services" itemTitle={(s) => s.title} itemSubtitle={(s) => (s.availabilityConfirmed ? 'Availability confirmed' : 'Availability not confirmed')} />;
}
