"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { CRM_STAGES } from "@/lib/crm-stages";

export function CrmStageLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const params = useSearchParams();
  const active = pathname.startsWith("/crm/replies") ? "" : params.get("stage") || "researching";
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const current = menuRef.current?.querySelector<HTMLElement>('[aria-current="page"]');
    current?.scrollIntoView({ inline: "center", block: "nearest" });
  }, [active]);

  return (
    <div className="crm-stage-menu" role="menu" aria-label="CRM stages" ref={menuRef}>
      {CRM_STAGES.map((stage) => (
        <Link
          key={stage.id}
          href={`/crm?stage=${stage.id}`}
          role="menuitem"
          aria-current={active === stage.id ? "page" : undefined}
          onClick={onNavigate}
        >
          #{stage.number} {stage.label}
        </Link>
      ))}
    </div>
  );
}
