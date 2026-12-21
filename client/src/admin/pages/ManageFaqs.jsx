import CrudManager from './CrudManager';

const fields = [
  { name: 'question', label: 'Question', type: 'text' },
  { name: 'answer', label: 'Answer', type: 'textarea' },
  { name: 'isActive', label: 'Show on website', type: 'checkbox' },
  { name: 'order', label: 'Display order', type: 'number' },
];
export default function ManageFaqs() {
  return <CrudManager title="FAQs" subtitle="Frequently asked questions on the home page." singular="FAQ" path="faqs" fields={fields} blank={{ question: '', answer: '', isActive: true, order: 0 }} itemTitle={(f) => f.question} itemSubtitle={(f) => f.answer} />;
}
