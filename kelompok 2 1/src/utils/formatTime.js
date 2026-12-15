/**
 * Utility functions for time and formatting in Process Management Simulator
 */

export function getCurrentTimestamp() {
  const now = new Date();
  return now.toTimeString().split(' ')[0]; // HH:MM:SS
}

export function formatStep(step) {
  return `Langkah #${step}`;
}
