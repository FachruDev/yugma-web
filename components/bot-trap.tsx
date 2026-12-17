"use client";

import { useSyncExternalStore } from "react";

// Time the page became interactive. Server render returns "" so hydration stays consistent.
let startedAt = 0;
const subscribe = () => () => {};
const getSnapshot = () => String((startedAt ||= Date.now()));
const getServerSnapshot = () => "";

/**
 * Hidden honeypot field plus a form timer. Real people never see or fill the field,
 * and they take more than a second or two to submit; most bots do neither.
 */
export function BotTrap() {
  const started = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return (
    <>
      <input type="hidden" name="_t" value={started} readOnly />
      <div aria-hidden="true" className="absolute -left-[9999px] top-0 h-px w-px overflow-hidden">
        <label>
          Jangan isi kolom ini
          <input type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>
    </>
  );
}
