'use client';

import Link, { type LinkProps } from 'next/link';
import type { AnchorHTMLAttributes, MouseEvent, ReactNode } from 'react';
import { useRouteFlow } from './RouteFlowProvider';

interface FlowLinkProps
  extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof LinkProps>,
    LinkProps {
  href: string;
  children: ReactNode;
  flowLabel?: string;
  accentHex?: string;
  playSound?: boolean;
}

export function FlowLink({
  href,
  children,
  flowLabel,
  accentHex,
  playSound,
  onClick,
  ...rest
}: FlowLinkProps) {
  const { handleFlowLinkClick } = useRouteFlow();

  function handleClick(e: MouseEvent<HTMLAnchorElement>) {
    onClick?.(e);
    if (e.defaultPrevented) return;
    handleFlowLinkClick(e, href, {
      label: flowLabel,
      accentHex,
      playSound,
    });
  }

  return (
    <Link href={href} onClick={handleClick} {...rest}>
      {children}
    </Link>
  );
}
