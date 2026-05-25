import { Accelerometer } from 'expo-sensors';
import { useEffect } from 'react';

export function useShake(onShake: () => void) {
  useEffect(() => {

    Accelerometer.setUpdateInterval(100);

    const subscription = Accelerometer.addListener((data) => {
      const { x, y, z } = data;

      const totalAcceleration = Math.abs(x) + Math.abs(y) + Math.abs(z);

      if (totalAcceleration > 2.5) {
        onShake();
      }
    });

    return () => {
      subscription.remove();
    };
  }, [onShake]);
}
