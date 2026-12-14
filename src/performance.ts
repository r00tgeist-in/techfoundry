// Device hints select a starting mode. The live model is available in both.
export function isLowPowerDevice() {
  const device = navigator as Navigator & { deviceMemory?: number }
  return device.hardwareConcurrency <= 4 || (device.deviceMemory ?? Infinity) <= 4
}
