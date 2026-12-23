"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, type ComponentProps } from "react";
import { readJoinCode, withJoinCode } from "@/features/join/helpers/join-code";

type AuthLinkProps = Omit<ComponentProps<typeof Link>, "href"> & {
  href: string;
};

function LinkWithCode({ href, ...props }: AuthLinkProps) {
  const code = readJoinCode(useSearchParams());

  return <Link href={withJoinCode(href, code)} {...props} />;
}

export function AuthLink(props: AuthLinkProps) {
  return (
    <Suspense fallback={<Link {...props} />}>
      <LinkWithCode {...props} />
    </Suspense>
  );
}
