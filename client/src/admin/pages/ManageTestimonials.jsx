import CrudManager from './CrudManager';

const fields = [
  { name: 'name', label: 'Customer name', type: 'text' },
  { name: 'location', label: 'City / Location', type: 'text' },
  { name: 'route', label: 'Journey / Route', type: 'text', hint: 'e.g. Amb to Chintpurni & Jwala Ji' },
  { name: 'quote', label: 'Verified customer quote', type: 'textarea' },
  {
    name: 'rating',
    label: 'Rating (optional)',
    type: 'select',
    options: [
      { value: '', label: 'No rating' },
      { value: 5, label: '5 Stars' },
      { value: 4, label: '4 Stars' },
      { value: 3, label: '3 Stars' },
      { value: 2, label: '2 Stars' },
      { value: 1, label: '1 Star' },
    ],
  },
  { name: 'image', label: 'Customer photo (optional)', type: 'image' },
  { name: 'isActive', label: 'Show on website', type: 'checkbox' },
  { name: 'order', label: 'Display order', type: 'number' },
];

const blank = { name: '', location: '', route: '', quote: '', rating: '', image: { url: '', publicId: '', alt: '' }, isActive: true, order: 0 };

export default function ManageTestimonials() {
  return (
    <CrudManager
      title="Testimonials"
      subtitle="Add only genuine customer reviews you have permission to publish. Never add fake testimonials."
      singular="testimonial"
      path="testimonials"
      fields={fields}
      blank={blank}
      imageFolder="testimonials"
      itemTitle={(t) => t.name}
      itemSubtitle={(t) => t.route || t.location}
    />
  );
}
