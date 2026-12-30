import { parseScans } from './events.js';
import { groupByParcel } from './group.js';
import { deliveryStatus } from './status.js';

/** One entry per parcel, with its status as of `now`. */
export function track(rawScans, now = new Date()) {
  const parcels = groupByParcel(parseScans(rawScans));
  return [...parcels]
    .map(([parcel, history]) => ({ parcel, ...deliveryStatus(history, now), history }))
    .sort((a, b) => a.parcel.localeCompare(b.parcel));
}

export function findParcel(rawScans, id, now = new Date()) {
  return track(rawScans, now).find((entry) => entry.parcel === id) ?? null;
}
