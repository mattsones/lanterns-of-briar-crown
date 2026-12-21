import { useEffect, useRef } from "react";

const layers: Array<{ current: HTMLDivElement | null }> = [];
const controls = 'button:enabled, [href], input:enabled, select:enabled, textarea:enabled, summary, [tabindex]';

function tabStops(modal: HTMLElement) {
  return Array.from(modal.querySelectorAll<HTMLElement>(controls)).filter(
    element => element.tabIndex >= 0 && !element.closest("[inert]") && element.getClientRects().length > 0,
  );
}

export function useModalAccessibility(close?: () => void, open = true) {
  const modalRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(close);
  closeRef.current = close;

  useEffect(() => {
    const modal = modalRef.current;
    if (!open || !modal) return;
    const previousFocus = document.activeElement as HTMLElement | null;
    layers.push(modalRef);
    if (!modal.contains(previousFocus)) (tabStops(modal)[0] || modal).focus({ preventScroll: true });

    const handleKeyDown = (event: KeyboardEvent) => {
      // Only the front layer owns keyboard navigation. Native dialogs handle their own focus.
      const active = modalRef.current;
      if (!active || event.defaultPrevented || layers[layers.length - 1] !== modalRef ||
          document.querySelector("dialog:modal")) return;
      if (event.key === "Escape" && closeRef.current) {
        event.preventDefault();
        closeRef.current();
        return;
      }
      if (event.key !== "Tab") return;
      const stops = tabStops(active);
      const index = stops.indexOf(document.activeElement as HTMLElement);
      if (index < 0 || (event.shiftKey ? index === 0 : index === stops.length - 1)) {
        event.preventDefault();
        (stops[event.shiftKey ? stops.length - 1 : 0] || active).focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      const wasFront = layers[layers.length - 1] === modalRef;
      layers.splice(layers.indexOf(modalRef), 1);
      if (wasFront && previousFocus?.isConnected && !previousFocus.closest("[inert]")) {
        previousFocus.focus({ preventScroll: true });
      }
    };
  }, [open]);

  return modalRef;
}
