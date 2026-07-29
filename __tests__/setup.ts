/* jsdom implements neither matchMedia nor rAF-driven animation APIs that the
   UI reaches for. Stubbed here rather than guarded in the components, so
   production code carries no test-only branches. */
if (typeof window !== 'undefined') {
  if (!window.matchMedia) {
    window.matchMedia = ((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    })) as typeof window.matchMedia;
  }

  if (!window.PointerEvent) {
    // userEvent dispatches pointer events; jsdom has no constructor for them.
    window.PointerEvent = window.MouseEvent as unknown as typeof window.PointerEvent;
  }

  if (!Element.prototype.scrollIntoView) {
    Element.prototype.scrollIntoView = () => {};
  }
}
