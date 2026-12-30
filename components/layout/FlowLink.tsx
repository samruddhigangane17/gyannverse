import Link from "next/link";
import type { ComponentProps } from "react";

type FlowLinkProps = ComponentProps<typeof Link> & {
  flowLabel?: string;
  accentHex?: string;
};

export function FlowLink({
  flowLabel,
  accentHex,
  ...props
}: FlowLinkProps) {
  return <Link {...props} />;
}

export default FlowLink;
