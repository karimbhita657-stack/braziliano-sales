/**
 * Sound Service: Placeholder for audio notifications
 * TODO: Implement actual sound playback with Web Audio API or audio files
 */

export const soundService = {
  play: (soundName: string): void => {
    // Placeholder: log to console instead of playing sound
    console.log(`[Sound] ${soundName}`);
  },
  playNotification: (): void => {
    // Placeholder
    console.log('[Sound] notification');
  },
  playSuccess: (): void => {
    console.log('[Sound] success');
  },
  playError: (): void => {
    console.log('[Sound] error');
  },
};

export default soundService;
