"use client";

import type { ReactNode } from "react";

interface TrackedExternalLinkProps {
  href: string;
  trackingUrl?: string;
  className?: string;
  children: ReactNode;
}

export function TrackedExternalLink({
  href,
  trackingUrl,
  className,
  children,
}: TrackedExternalLinkProps) {
  const handleClick = () => {
    if (trackingUrl) {
      fetch(trackingUrl, { keepalive: true, mode: "no-cors" }).catch(() => {});
    }
  };

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      onClick={handleClick}
    >
      {children}
    </a>
  );
}
