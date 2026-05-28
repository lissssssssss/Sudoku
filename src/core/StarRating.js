export default class StarRating {
  static calculate(elapsed, baseTime, hintsUsed) {
    if (hintsUsed === 0 && elapsed < baseTime) return 3;
    if (hintsUsed <= 2 && elapsed < baseTime * 2) return 2;
    return 1;
  }
}
