export default class StarRating {
  static calculate(elapsed, baseTime, hintsUsed) {
    if (hintsUsed === 0 && elapsed < baseTime) return 3;
    if (hintsUsed <= 2 && elapsed < baseTime * 2) return 2;
    return 1;
  }

  static score(elapsed, baseTime, errorCount, hintsUsed) {
    const time = Math.min(40, Math.round(baseTime / elapsed * 40));
    const accuracy = Math.max(0, 40 - errorCount * 5);
    const efficiency = Math.max(0, 20 - hintsUsed * 5);
    return Math.min(100, time + accuracy + efficiency);
  }
}
