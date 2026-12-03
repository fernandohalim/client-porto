"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ComponentProps } from "react";
import { closeCase } from "@/lib/turn";

// From a case study back to its row in the selected work
export default function BackLink(props: Omit<ComponentProps<typeof Link>, "href" | "onClick">) {
  const router = useRouter();
  return <Link {...props} href="/#work" onClick={(e) => closeCase(e, router)} />;
}
