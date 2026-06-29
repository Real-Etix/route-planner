import { describe, it, expect } from 'vitest';
import { formatDistance, formatDuration, toLatLng } from './format.js';

describe('formatDistance', () => {
  it('shows metres below one kilometre', () => {
    expect(formatDistance(850)).toBe('850 m');
  });

  it('shows kilometres with one decimal at or above 1000 m', () => {
    expect(formatDistance(20000)).toBe('20.0 km');
    expect(formatDistance(1500)).toBe('1.5 km');
  });

  it('returns a dash for invalid input', () => {
    expect(formatDistance(undefined)).toBe('—');
    expect(formatDistance(NaN)).toBe('—');
  });
});

describe('formatDuration', () => {
  it('formats sub-hour durations in minutes', () => {
    expect(formatDuration(1800)).toBe('30 min');
  });

  it('formats whole hours without minutes', () => {
    expect(formatDuration(3600)).toBe('1 h');
  });

  it('formats hours and minutes together', () => {
    expect(formatDuration(3900)).toBe('1 h 5 min');
  });

  it('returns a dash for invalid input', () => {
    expect(formatDuration(NaN)).toBe('—');
  });
});

describe('toLatLng', () => {
  it('converts a [lat, lng] string pair into numbers', () => {
    expect(toLatLng(['22.372081', '114.107877'])).toEqual({
      lat: 22.372081,
      lng: 114.107877,
    });
  });
});
