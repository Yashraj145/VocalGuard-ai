import { describe, it, expect } from 'vitest';
import { formatTime } from '../timeUtils';

describe('timeUtils', () => {
    describe('formatTime', () => {
        it('formats zero seconds correctly', () => {
            expect(formatTime(0)).toBe('00:00');
        });

        it('formats single-digit seconds correctly', () => {
            expect(formatTime(5)).toBe('00:05');
        });

        it('formats multi-digit seconds correctly', () => {
            expect(formatTime(45)).toBe('00:45');
        });

        it('formats single-digit minutes correctly', () => {
            expect(formatTime(65)).toBe('01:05');
        });

        it('formats multi-digit minutes correctly', () => {
            expect(formatTime(605)).toBe('10:05');
        });
    });
});
