import Link from "next/link";
import type { ComponentProps } from "react";
import { isPreview, route } from "@/lib/asset";

/** next/link en production ; simple lien HTML dans l'aperçu statique. */
export function QLink({ href, ...rest }: Omit<ComponentProps<typeof Link>, "href"> & { href: string }) {
  if (isPreview) return <a href={route(href)} {...(rest as ComponentProps<"a">)} />;
  return <Link href={href} {...rest} />;
}
