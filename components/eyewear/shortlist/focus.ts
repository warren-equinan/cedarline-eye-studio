// Removing a frame also removes the button that was pressed, which drops focus
// to the page body. Focus moves back only in that case.
export function shouldRestoreFocus(previous: number, next: number, focusLost: boolean): boolean {
  return next < previous && focusLost;
}
