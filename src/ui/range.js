/** Fill a slider up to its thumb. Chrome and Safari have no style for that, so CSS reads --progress. */
export const paintRange = (el) => el.style.setProperty('--progress', `${((el.value - el.min) / (el.max - el.min)) * 100}%`);

/** Fill a slider between its center and its thumb, for a value that can go either way. */
export function paintCentered(el) {
  const at = ((el.value - el.min) / (el.max - el.min)) * 100;
  el.style.setProperty('--from', `${Math.min(50, at)}%`);
  el.style.setProperty('--progress', `${Math.max(50, at)}%`);
}
