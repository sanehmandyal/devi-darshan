// Explicit map (instead of `import * as`) so the bundler only ships the icons we use.
import { Car, MapPin, Route, Mountain, ArrowRight, Repeat, Landmark, Users, Plane, Compass } from 'lucide-react';

export const SERVICE_ICONS = { Car, MapPin, Route, Mountain, ArrowRight, Repeat, Landmark, Users, Plane, Compass };
export const getServiceIcon = (name) => SERVICE_ICONS[name] || Car;
