import { formatDuration } from './format';

describe('formatDuration', () => {
  it('shows minutes and padded seconds', () => {
    expect(formatDuration(0)).toBe('0:00');
    expect(formatDuration(65)).toBe('1:05');
    expect(formatDuration(600)).toBe('10:00');
  });

  it('adds hours for long matches', () => {
    expect(formatDuration(3725)).toBe('1:02:05');
  });
});
