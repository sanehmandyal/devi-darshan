import { useState } from 'react';
import Modal from './Modal';
import { adminApi } from '../admin/adminApi';
import { errorMessage } from '../services/api';
import { TRIP_TYPES } from '../utils/format';
import { Checkbox, ImageInput, Notice, SelectField, TextArea, TextField } from '../admin/components/ui';

const ICONS = ['Car', 'MapPin', 'Route', 'Mountain', 'ArrowRight', 'Repeat', 'Landmark', 'Users', 'Plane', 'Compass'];

export default function QuickServiceEditModal({ service, onClose, onSaved }) {
  const isNew = !service?._id;
  const [f, setF] = useState(
    service || {
      title: '',
      shortDescription: '',
      description: '',
      tripType: '',
      icon: 'Car',
      image: { url: '', publicId: '', alt: '' },
      availabilityConfirmed: false,
      isActive: true,
      order: 0,
    }
  );
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  const set = (k) => (v) => setF((x) => ({ ...x, [k]: v }));

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErr('');
    try {
      const payload = {
        title: f.title,
        shortDescription: f.shortDescription,
        description: f.description,
        tripType: f.tripType,
        icon: f.icon,
        image: f.image,
        availabilityConfirmed: Boolean(f.availabilityConfirmed),
        isActive: f.isActive !== false,
        order: Number(f.order || 0),
      };
      if (isNew) await adminApi.create('services', payload);
      else await adminApi.update('services', service._id, payload);
      onSaved();
      onClose();
    } catch (ex) {
      setErr(errorMessage(ex));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open onClose={onClose} title={isNew ? 'Add Service' : `Edit: ${service.title}`} wide>
      <form onSubmit={handleSave} className="space-y-4">
        <Notice error={err} />
        <TextField label="Service name" value={f.title} onChange={set('title')} required />
        <TextField label="Short description" value={f.shortDescription} onChange={set('shortDescription')} required />
        <TextArea label="Full description" value={f.description} onChange={set('description')} rows={3} />
        <div className="grid gap-3 sm:grid-cols-2">
          <SelectField label="Trip type" value={f.tripType} onChange={set('tripType')} options={[{ value: '', label: 'None' }, ...TRIP_TYPES]} />
          <SelectField label="Icon" value={f.icon} onChange={set('icon')} options={ICONS} />
        </div>
        <div className="space-y-2 rounded-xl border border-sand-dark/60 p-3">
          <ImageInput
            label="Service image"
            url={f.image?.url}
            publicId={f.image?.publicId}
            folder="services"
            onChange={(x) => set('image')({ ...(f.image || {}), ...x })}
          />
          <TextField
            label="Image ALT text"
            value={f.image?.alt}
            onChange={(a) => set('image')({ ...(f.image || {}), alt: a })}
          />
        </div>
        <div className="flex flex-wrap gap-6">
          <Checkbox label="Availability confirmed" checked={f.availabilityConfirmed} onChange={set('availabilityConfirmed')} />
          <Checkbox label="Show on website" checked={f.isActive !== false} onChange={set('isActive')} />
        </div>
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" className="btn btn-outline btn-sm" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>{saving ? 'Saving...' : 'Save changes'}</button>
        </div>
      </form>
    </Modal>
  );
}
