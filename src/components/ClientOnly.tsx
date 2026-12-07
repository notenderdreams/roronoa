"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * Renders children only in the browser. Used for the auth forms: password managers edit
 * server-rendered inputs before React hydrates, which makes React rebuild the page (flicker).
 */
export function ClientOnly({
  children,
  className,
}: {
  children: React.ReactNode;
  className: string;
}) {
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  // the box keeps its size while empty, so nothing around it jumps when the form appears
  return <div className={`flex w-full max-w-sm flex-col ${className}`}>{mounted && children}</div>;
}
