import Link from "next/link";
import type { ReactNode } from "react";
import { EYEWEAR_PATH } from "../../../lib/eyewear/types";
import shared from "../shared/shared.module.css";
import { ShortlistLinks } from "../shared/shortlist-links";

export function ShortlistIntro({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className={shared.pageHeader}>
      <div>
        <p className="eyebrow">Eyewear</p>
        <h1>{title}</h1>
        <p className={shared.lead}>{children}</p>
      </div>
      <div>
        <Link href={EYEWEAR_PATH} className={shared.link}>
          Back to all frames
        </Link>
        <ShortlistLinks />
      </div>
    </div>
  );
}
