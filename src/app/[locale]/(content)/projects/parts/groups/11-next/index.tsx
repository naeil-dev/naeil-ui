/* eslint-disable @next/next/no-img-element -- small site-owned pictures. */
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, Clock, Search, TriangleAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Shot } from "../../shared/media";
import { Heading, keep, Note, phrases, Section } from "../../shared/section";
import film from "../../shared/media/film-21-0.webp";
import type { PartMap } from "../../registry";
import { AskPart, Newsletter, Share } from "./client";
import { media } from "../../samples";
import { ProductFamily } from "./product-family";
import copy from "./copy.json";
import reading from "./media/reading-light.webp";
import styles from "./next.module.css";

const c = copy.parts;
const storm = "/ko/projects/co-storm-lab";

function Band() {
  const t = c["cta-band"];
  return (
    <Section width="full" className={styles.band}>
      <div>
        <Heading size="hero" title={t.title} body={t.body}>
          <Button asChild size="lg"><Link href={storm}>{t.button}<ArrowRight aria-hidden /></Link></Button>
        </Heading>
      </div>
      {[0, 1, 2, 3].map(i => <img key={i} src="/images/jellyfish.png" width={256} height={256} alt="" data-i={i} />)}
    </Section>
  );
}

function Doors() {
  const t = c["cta-cards"];
  const s = t.samples;
  return (
    <Section className={styles.doors}>
      <Heading size="large" title={t.title} />
      <div>
        <Link href={storm} data-door="debate" className="ui-focus">
          <h3>{t.debate.title}<ArrowRight aria-hidden /></h3>
          <p>{t.debate.body}</p>
          <div aria-hidden><Shot src={reading} alt="" /></div>
          <small>{keep(t.debate.name)}</small>
        </Link>
        <Link href="/ko/design" data-door="parts" className="ui-focus dark">
          <h3>{t.parts.title}<ArrowRight aria-hidden /></h3>
          <p>{t.parts.body}</p>
          <div aria-hidden>
            <span><Button asChild size="lg"><span>{s.save}</span></Button><Button asChild size="lg" variant="outline"><span>{s.cancel}</span></Button><Button asChild size="lg" variant="destructive"><span>{s.delete}</span></Button></span>
            <span className={styles.field}><Search />{s.search}</span>
            <span><Badge variant="secondary"><Check />{s.done}</Badge><Badge variant="outline"><Clock />{s.wait}</Badge><Badge variant="outline"><TriangleAlert />{s.error}</Badge></span>
          </div>
          <small>{t.parts.name}</small>
        </Link>
      </div>
      <Note>{t.caption}</Note>
    </Section>
  );
}

function NextWork() {
  const t = c["related-work"];
  return (
    <Section tone="night" width="full" flush="both" className={styles.nextWork}>
      <Link href={storm} className="ui-focus">
        <Shot src={film} alt={t.alt} />
        <span className={styles.nextText}>
          <span>{t.label}</span>
          <h2>{keep(t.name)}<ArrowRight aria-hidden /></h2>
          <span>{t.body}</span>
        </span>
      </Link>
      <div><Note>{t.caption}</Note><Link href="/ko/projects" className="ui-focus">{t.all}<ArrowRight aria-hidden /></Link></div>
    </Section>
  );
}

function Signpost() {
  const t = c["community-links"];
  return (
    <Section width="full" flush="bottom" className={styles.signpost}>
      <Heading align="center" size="large" title={t.title} body={t.body} />
      <ul>
        {Object.entries(t.links).map(([key, link]) => (
          <li key={key} data-key={key}>
            <a href={link.href} target="_blank" rel="noreferrer"><b>{link.name}<ArrowUpRight aria-hidden /></b><span>{link.body}</span></a>
          </li>
        ))}
      </ul>
      <svg viewBox="0 0 1440 220" preserveAspectRatio="none" aria-hidden><path d="M0 120C240 40 420 60 720 96s520 20 720-40v164H0z" /><path d="M0 170c300-60 560-20 800-30s420-60 640-30v110H0z" /></svg>
    </Section>
  );
}

function Letterbox() {
  const t = c.newsletter;
  return (
    <Section tone="night" width="full" className={styles.sea}>
      <img src="/images/turtle.png" width={256} height={256} alt="" />
      <img src="/images/fish.png" width={256} height={256} alt="" />
      <img src="/images/coral.png" width={256} height={256} alt="" />
      <div>
        <h2>{phrases(t.title)}</h2>
        <p>{t.body}</p>
        <Newsletter />
        <Note example>{t.note}</Note>
      </div>
    </Section>
  );
}

export const parts: PartMap = {
  "cta-band": Band,
  "cta-input": AskPart,
  "cta-cards": Doors,
  "related-work": NextWork,
  "product-family": () => <ProductFamily text={c["product-family"]} labels={c["product-family"]} href={storm} apps={Object.keys(c["product-family"].apps)} media={media["product-family"]} />,
  "community-links": Signpost,
  newsletter: Letterbox,
  "share-links": Share,
};
