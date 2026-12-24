import React, { useMemo, useState } from 'react';
import { BarChart3, Info } from 'lucide-react';
import type { CurbsideSpace } from '../types';
import {
  estimateOccupancy,
  forecastOccupancy,
  rankSpaces,
  zoneOccupancySummary,
} from '../lib/occupancy';

interface OccupancyPanelProps {
  spaces: CurbsideSpace[];
  selectedSpace: CurbsideSpace | null;
  origin: { lat: number; lng: number } | null;
  needsEvCharging: boolean;
  onSelect: (space: CurbsideSpace) => void;
}

const barColour = (rate: number): string =>
  rate >= 0.95 ? 'bg-red-600' : rate >= 0.75 ? 'bg-red-400' : rate >= 0.45 ? 'bg-amber-400' : 'bg-green-500';

/**
 * Curbside occupancy visualisation + allocation recommendations.
 *
 * Estimates come from the deterministic time/zone/traffic model in
 * `src/lib/occupancy.ts` over demo data. They are simulated, not live
 * sensor readings, and are labelled as such (HSUP data audit: real-time
 * Budapest occupancy needs sensors or a commercial feed).
 */
const OccupancyPanel: React.FC<OccupancyPanelProps> = ({
  spaces,
  selectedSpace,
  origin,
  needsEvCharging,
  onSelect,
}) => {
  const [hour, setHour] = useState<number>(new Date().getHours());
  const [traffic, setTraffic] = useState<number | null>(null); // null = proxy

  const input = useMemo(
    () => ({ hour, ...(traffic === null ? {} : { trafficCongestion: traffic }) }),
    [hour, traffic],
  );
  const zones = useMemo(() => zoneOccupancySummary(spaces, input), [spaces, input]);
  const ranked = useMemo(
    () => rankSpaces(spaces, { origin, needsEvCharging }, input).slice(0, 3),
    [spaces, origin, needsEvCharging, input],
  );
  const forecastSpace = selectedSpace ?? ranked[0]?.space ?? spaces[0] ?? null;
  const forecast = useMemo(
    () => (forecastSpace ? forecastOccupancy(forecastSpace) : []),
    [forecastSpace],
  );
  const selectedEstimate = forecastSpace ? estimateOccupancy(forecastSpace, input) : null;

  return (
    <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center space-x-3">
          <BarChart3 className="h-6 w-6 text-blue-600" />
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              Occupancy estimate &amp; space allocation
            </h3>
            <p className="text-sm text-gray-600">
              Time-of-day, Budapest zone (A–D) and traffic model
            </p>
          </div>
        </div>
        <span className="px-2 py-1 bg-amber-100 text-amber-800 rounded text-xs font-medium">
          Simulated estimate — not live sensor data
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <label className="text-sm text-gray-700">
          Hour of day: <span className="font-medium">{String(hour).padStart(2, '0')}:00</span>
          <input
            type="range"
            min={0}
            max={23}
            value={hour}
            onChange={(event) => setHour(Number(event.target.value))}
            className="w-full mt-2"
          />
        </label>
        <label className="text-sm text-gray-700">
          Traffic congestion:{' '}
          <span className="font-medium">
            {traffic === null ? 'auto (time-of-day proxy)' : `${Math.round(traffic * 100)}%`}
          </span>
          <input
            type="range"
            min={0}
            max={100}
            value={traffic === null ? 50 : Math.round(traffic * 100)}
            onChange={(event) => setTraffic(Number(event.target.value) / 100)}
            className="w-full mt-2"
          />
          {traffic !== null && (
            <button
              type="button"
              onClick={() => setTraffic(null)}
              className="text-xs text-blue-600 underline mt-1"
            >
              Reset to automatic proxy
            </button>
          )}
        </label>
      </div>

      <div>
        <h4 className="text-sm font-semibold text-gray-900 mb-3">
          Mean estimated occupancy by zone
        </h4>
        <div className="space-y-3">
          {zones.map(({ zone, label, spaces: count, meanOccupancy }) => (
            <div key={zone} className="flex items-center gap-3 text-sm">
              <span className="w-52 shrink-0 text-gray-700">
                {label} <span className="text-gray-400">({count})</span>
              </span>
              <div className="flex-1 h-3 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className={`h-full ${barColour(meanOccupancy)}`}
                  style={{ width: `${Math.round(meanOccupancy * 100)}%` }}
                />
              </div>
              <span className="w-12 text-right font-medium text-gray-900">
                {count === 0 ? '—' : `${Math.round(meanOccupancy * 100)}%`}
              </span>
            </div>
          ))}
        </div>
      </div>

      {forecastSpace && selectedEstimate && (
        <div>
          <h4 className="text-sm font-semibold text-gray-900 mb-1">
            24-hour forecast — {forecastSpace.location} (Zone {selectedEstimate.zone})
          </h4>
          <p className="text-xs text-gray-500 mb-3">
            At {String(hour).padStart(2, '0')}:00: est.{' '}
            {Math.round(selectedEstimate.occupancyRate * 100)}% occupied, ~
            {selectedEstimate.estimatedFreeSpots} of {selectedEstimate.capacity} spots free.
          </p>
          <div className="flex items-end gap-1 h-24" aria-hidden="true">
            {forecast.map(({ hour: forecastHour, occupancyRate }) => (
              <div
                key={forecastHour}
                title={`${String(forecastHour).padStart(2, '0')}:00 — ${Math.round(occupancyRate * 100)}%`}
                className={`flex-1 rounded-t ${barColour(occupancyRate)} ${
                  forecastHour === hour ? 'ring-2 ring-blue-600' : ''
                }`}
                style={{ height: `${Math.max(4, Math.round(occupancyRate * 100))}%` }}
              />
            ))}
          </div>
          <div className="flex justify-between text-xs text-gray-400 mt-1">
            <span>00:00</span>
            <span>06:00</span>
            <span>12:00</span>
            <span>18:00</span>
            <span>23:00</span>
          </div>
          <ul className="mt-3 space-y-1">
            {selectedEstimate.factors.map((factor) => (
              <li key={factor} className="flex items-start gap-2 text-xs text-gray-500">
                <Info className="h-3 w-3 mt-0.5 shrink-0" />
                {factor}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div>
        <h4 className="text-sm font-semibold text-gray-900 mb-3">
          Recommended allocation {needsEvCharging ? '(EV charging required)' : ''}
        </h4>
        {ranked.length === 0 ? (
          <p className="text-sm text-gray-500">No spaces match the current requirements.</p>
        ) : (
          <ol className="space-y-2">
            {ranked.map(({ space, score, reasons }, index) => (
              <li key={space.id}>
                <button
                  type="button"
                  onClick={() => onSelect(space)}
                  className="w-full text-left p-3 border border-gray-200 rounded-lg hover:border-blue-300 transition-colors"
                >
                  <span className="font-medium text-gray-900">
                    {index + 1}. {space.location}
                  </span>{' '}
                  <span className="text-sm text-blue-600 font-medium">score {score}/100</span>
                  <span className="block text-xs text-gray-500 mt-1">{reasons.join(' · ')}</span>
                </button>
              </li>
            ))}
          </ol>
        )}
        <p className="text-xs text-gray-400 mt-2">
          Ranking only — selecting a recommendation does not reserve the space.
        </p>
      </div>
    </section>
  );
};

export default OccupancyPanel;
