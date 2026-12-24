// Deterministic curbside occupancy estimation and space-allocation ranking.
//
// This implements the HSUP prototype specification (technical report,
// 2025-04-03): "Occupancy Estimation — based on time-of-day, zone pricing,
// and traffic congestion", plus the roadmap item "improve the predictive
// algorithm with time-based and zone-aware logic".
//
// IMPORTANT: this is a transparent heuristic model over demo/static data.
// It is NOT live sensor data and NOT a trained ML model. Real-time occupancy
// in Budapest was documented as unavailable without sensors or a commercial
// feed (e.g. Parkopedia), so estimates are labelled as simulated in the UI.
// The function signatures accept a measured `trafficCongestion` (0..1) so a
// real traffic feed (e.g. Google Maps Traffic layer / Directions durations)
// can replace the time-of-day proxy without changing callers.

import type { CurbsideSpace, ParkingZone } from '../types';

export interface OccupancyInput {
  /** Hour of day, 0-23. Defaults to the current local hour. */
  hour?: number;
  /** Day of week, 0 = Sunday .. 6 = Saturday. Defaults to today. */
  dayOfWeek?: number;
  /**
   * Traffic congestion around the space, 0 (free flow) .. 1 (gridlock).
   * When omitted, a time-of-day proxy is used.
   */
  trafficCongestion?: number;
}

export interface OccupancyEstimate {
  spaceId: string;
  zone: ParkingZone;
  /** Estimated share of capacity occupied, 0..1. */
  occupancyRate: number;
  /** Estimated free spots (capacity-aware, at least the modelled share). */
  estimatedFreeSpots: number;
  capacity: number;
  level: 'low' | 'moderate' | 'high' | 'full';
  /** Human-readable factors that drove the estimate, for explainability. */
  factors: string[];
  /** Always true until a real sensor/feed replaces the model. */
  simulated: true;
}

/**
 * Budapest parking zones A-D (documented in the HSUP data audit).
 * `baseDemand` and `priceBand` are prototype assumptions for relative
 * modelling only — they are NOT official municipal tariffs.
 */
export const BUDAPEST_ZONES: Record<
  ParkingZone,
  { label: string; baseDemand: number; description: string }
> = {
  A: { label: 'Zone A (city centre)', baseDemand: 0.82, description: 'Highest demand, shortest stays' },
  B: { label: 'Zone B (inner districts)', baseDemand: 0.68, description: 'High demand near centre' },
  C: { label: 'Zone C (outer inner districts)', baseDemand: 0.52, description: 'Moderate demand' },
  D: { label: 'Zone D (peripheral)', baseDemand: 0.36, description: 'Lower demand, longer stays' },
};

/** Infer a zone from price when a space does not declare one (demo data). */
export function inferZone(space: CurbsideSpace): ParkingZone {
  if (space.zone) return space.zone;
  if (space.price >= 4) return 'A';
  if (space.price >= 3) return 'B';
  if (space.price >= 1.5) return 'C';
  return 'D';
}

const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));

/**
 * Time-of-day demand curve (0..1 multiplier): morning and evening peaks on
 * weekdays, a flatter midday hump at weekends, near-zero overnight.
 */
export function timeOfDayDemand(hour: number, dayOfWeek: number): number {
  const weekend = dayOfWeek === 0 || dayOfWeek === 6;
  const gaussian = (centre: number, width: number): number =>
    Math.exp(-((hour - centre) ** 2) / (2 * width ** 2));
  if (weekend) {
    return clamp01(0.18 + 0.55 * gaussian(13, 3.2) + 0.3 * gaussian(20, 2.4));
  }
  return clamp01(
    0.12 + 0.78 * gaussian(9, 1.9) + 0.62 * gaussian(13, 2.6) + 0.72 * gaussian(17.5, 2.1),
  );
}

/** Congestion proxy used when no measured traffic value is supplied. */
export function trafficProxy(hour: number, dayOfWeek: number): number {
  return clamp01(timeOfDayDemand(hour, dayOfWeek) * 0.85);
}

export function estimateOccupancy(
  space: CurbsideSpace,
  input: OccupancyInput = {},
): OccupancyEstimate {
  const now = new Date();
  const hour = input.hour ?? now.getHours();
  const dayOfWeek = input.dayOfWeek ?? now.getDay();
  const zone = inferZone(space);
  const capacity = Math.max(1, space.capacity ?? 1);
  const traffic = clamp01(input.trafficCongestion ?? trafficProxy(hour, dayOfWeek));
  const demand = timeOfDayDemand(hour, dayOfWeek);

  // Zone base demand, scaled by time of day; congestion pushes drivers to
  // park rather than circulate; higher prices damp demand slightly.
  const priceDamping = clamp01(space.price / 12) * 0.12;
  let rate =
    BUDAPEST_ZONES[zone].baseDemand * (0.35 + 0.75 * demand) +
    traffic * 0.14 -
    priceDamping;

  // A known current status is stronger evidence than the model.
  if (space.status === 'occupied' || space.status === 'reserved') rate = Math.max(rate, 0.9);
  if (space.status === 'maintenance') rate = 1;
  if (space.status === 'available') rate = Math.min(rate, 0.85);

  const occupancyRate = clamp01(rate);
  const estimatedFreeSpots =
    space.status === 'maintenance'
      ? 0
      : Math.max(0, Math.round(capacity * (1 - occupancyRate)));

  const factors = [
    `${BUDAPEST_ZONES[zone].label} base demand ${Math.round(BUDAPEST_ZONES[zone].baseDemand * 100)}%`,
    `time-of-day demand ${Math.round(demand * 100)}% at ${String(hour).padStart(2, '0')}:00`,
    `traffic congestion ${Math.round(traffic * 100)}%${input.trafficCongestion === undefined ? ' (time-of-day proxy)' : ''}`,
    space.price > 0 ? `price damping −${Math.round(priceDamping * 100)} pts` : 'free parking (no price damping)',
  ];
  if (space.status !== 'available') factors.push(`current status: ${space.status}`);

  return {
    spaceId: space.id,
    zone,
    occupancyRate,
    estimatedFreeSpots,
    capacity,
    level:
      occupancyRate >= 0.95 ? 'full' : occupancyRate >= 0.75 ? 'high' : occupancyRate >= 0.45 ? 'moderate' : 'low',
    factors,
    simulated: true,
  };
}

/** 24-hour forecast for one space (same day-of-week, traffic proxy). */
export function forecastOccupancy(
  space: CurbsideSpace,
  dayOfWeek: number = new Date().getDay(),
): Array<{ hour: number; occupancyRate: number }> {
  return Array.from({ length: 24 }, (_, hour) => ({
    hour,
    occupancyRate: estimateOccupancy(space, { hour, dayOfWeek }).occupancyRate,
  }));
}

/** Mean estimated occupancy per Budapest zone, for dashboard visualisation. */
export function zoneOccupancySummary(
  spaces: CurbsideSpace[],
  input: OccupancyInput = {},
): Array<{ zone: ParkingZone; label: string; spaces: number; meanOccupancy: number }> {
  return (Object.keys(BUDAPEST_ZONES) as ParkingZone[]).map((zone) => {
    const inZone = spaces.filter((space) => inferZone(space) === zone);
    const meanOccupancy =
      inZone.length === 0
        ? 0
        : inZone.reduce((sum, space) => sum + estimateOccupancy(space, input).occupancyRate, 0) /
          inZone.length;
    return { zone, label: BUDAPEST_ZONES[zone].label, spaces: inZone.length, meanOccupancy };
  });
}

export function haversineKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  const toRad = (deg: number): number => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

export interface AllocationRequest {
  origin?: { lat: number; lng: number } | null;
  needsEvCharging?: boolean;
  maxPrice?: number;
  /** Intended stay, minutes; spaces with a shorter max duration are excluded. */
  durationMinutes?: number;
}

export interface AllocationResult {
  space: CurbsideSpace;
  estimate: OccupancyEstimate;
  distanceKm: number | null;
  /** 0..100, higher is a better allocation for this request. */
  score: number;
  reasons: string[];
}

/**
 * Space-allocation / optimisation ranking: prefer spaces likely to be free,
 * close to the driver, cheap, and matching EV/duration requirements.
 * This is the documented "space optimization" logic at prototype level;
 * it does not reserve anything.
 */
export function rankSpaces(
  spaces: CurbsideSpace[],
  request: AllocationRequest = {},
  input: OccupancyInput = {},
): AllocationResult[] {
  return spaces
    .filter((space) => space.status !== 'maintenance')
    .filter((space) => !request.needsEvCharging || space.features.includes('EV Charging'))
    .filter((space) => request.maxPrice === undefined || space.price <= request.maxPrice)
    .filter(
      (space) =>
        request.durationMinutes === undefined || space.maxDuration >= request.durationMinutes,
    )
    .map((space) => {
      const estimate = estimateOccupancy(space, input);
      const distanceKm = request.origin ? haversineKm(request.origin, space.coordinates) : null;
      const availabilityScore = (1 - estimate.occupancyRate) * 55;
      const distanceScore = distanceKm === null ? 15 : Math.max(0, 30 - distanceKm * 6);
      const priceScore = Math.max(0, 15 - space.price * 2.5);
      const score = Math.round(availabilityScore + distanceScore + priceScore);
      const reasons = [
        `est. ${Math.round((1 - estimate.occupancyRate) * 100)}% free (${estimate.level} occupancy, Zone ${estimate.zone})`,
        distanceKm === null ? 'distance unknown (no origin)' : `${distanceKm.toFixed(1)} km away`,
        space.price === 0 ? 'free' : `$${space.price.toFixed(2)}/hour`,
      ];
      if (space.features.includes('EV Charging')) reasons.push('EV charging');
      return { space, estimate, distanceKm, score, reasons };
    })
    .sort((a, b) => b.score - a.score);
}
