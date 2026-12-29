import Link from "next/link";
import type { ReactNode } from "react";
import { EYEWEAR_PATH } from "../../../lib/eyewear/types";
import shared from "../shared/shared.module.css";

export function EmptyShortlist({ children }: { children: ReactNode }) {
  return (
    <div className={shared.empty}>
      <p>{children}</p>
      <Link className="button" href={EYEWEAR_PATH}>
        Browse frames
      </Link>
    </div>
  );
}
