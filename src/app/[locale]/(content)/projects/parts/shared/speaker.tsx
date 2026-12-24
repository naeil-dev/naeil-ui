/* eslint-disable @next/next/no-img-element -- small local SVG portraits. */
import type { ReactNode } from "react";
import { Building2 } from "lucide-react";
import { cn } from "@/lib/utils";
import moderator from "./media/face-moderator.svg";
import regulation from "./media/face-regulation.svg";
import purchasing from "./media/face-purchasing.svg";
import engineering from "./media/face-engineering.svg";
import sales from "./media/face-sales.svg";
import audit from "./media/face-audit.svg";
import styles from "./shared.module.css";

/** Everyone in the car case. All but the company are AI roles; the company's answers were prepared beforehand. */
export const people = {
  moderator: { name: "진행자", face: moderator },
  engineering: { name: "차량 통신 개발 담당", face: engineering },
  purchasing: { name: "부품 구매 담당", face: purchasing },
  audit: { name: "준법·감사 담당", face: audit },
  sales: { name: "미국 판매 담당", face: sales },
  regulation: { name: "미국 규제 담당", face: regulation },
  company: { name: "가상 회사의 답", face: undefined },
} as const;
export type Person = keyof typeof people;

export function Face({ who, className }: { who: Person; className?: string }) {
  const { face } = people[who];
  return (
    <span className={cn(styles.face, className)} data-who={who}>
      {face ? <img src={face.src} width={64} height={68} alt="" /> : <Building2 aria-hidden />}
    </span>
  );
}

/** Portrait, role and what was said. */
export function Speaker({ who, className, children }: { who: Person; className?: string; children: ReactNode }) {
  return (
    <div className={cn(styles.speaker, className)}>
      <Face who={who} />
      <div>
        <p className={styles.role}>{people[who].name}{who !== "company" && <span>AI</span>}</p>
        <div className={styles.said}>{children}</div>
      </div>
    </div>
  );
}
