export default function findClosest(values: number[], currentValue: number, preferredIndex = -1) {
  const closestValue = values.reduce<{ distance: number; index: number } | null>(
    (acc, value: number, index: number) => {
      const distance = Math.abs(currentValue - value);

      if (acc == null || distance <= acc.distance) {
        return {
          distance,
          index,
        };
      }

      return acc;
    },
    null,
  );
  const closestIndex = closestValue?.index;

  if (closestIndex == null) {
    return closestIndex;
  }

  if (preferredIndex >= 0 && values[preferredIndex] === values[closestIndex]) {
    return preferredIndex;
  }

  return closestIndex;
}
