"use client";

import { useState } from "react";
import { Bell, House, Moon, Sun, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Heading, keep, Note, Section } from "../../shared/section";
import copy from "./copy.json";
import styles from "./showing.module.css";

const t = copy.parts["toggle-compare"];
const icons = [House, Bell, Users];

/** One practice screen made of package parts. It is a picture here, so nothing in it takes focus. */
function Room() {
  const s = t.screen;
  return (
    <div className={styles.room}>
      <ul>{s.menu.map((name, i) => { const Icon = icons[i]; return <li key={name} data-on={i === 1 || undefined}><Icon aria-hidden />{name}</li>; })}</ul>
      <div>
        <p>{s.title}<Badge variant="success">{s.state}</Badge></p>
        {s.rows.map(([name, body], i) => <div key={name}><span><b>{name}</b>{body}</span><Switch defaultChecked={i !== 1} tabIndex={-1} aria-label={name} /></div>)}
        <div><span><b>{s.field}</b></span><Input defaultValue={s.value} aria-label={s.field} tabIndex={-1} /></div>
        <footer><Button variant="outline" tabIndex={-1}>{s.cancel}</Button><Button tabIndex={-1}>{s.save}</Button></footer>
      </div>
    </div>
  );
}

/** The dark copy lies on the light one; the button moves the slanted edge between them. */
export function Toggle() {
  const [dark, setDark] = useState(false);
  return (
    <Section tone="soft" className={styles.toggle}>
      <div>
        <Heading size="large" title={t.title} body={keep(t.body)} />
        <div role="group" aria-label={t.choose}>
          <button type="button" className="ui-focus" aria-pressed={!dark} onClick={() => setDark(false)}><Sun aria-hidden />{t.light}</button>
          <button type="button" className="ui-focus" aria-pressed={dark} onClick={() => setDark(true)}><Moon aria-hidden />{t.dark}</button>
        </div>
      </div>
      <div className={styles.toggleStage} data-mode={dark ? "dark" : "light"} role="img" aria-label={dark ? t.darkAlt : t.lightAlt}>
        <div inert data-layer="light"><Room /></div>
        <div inert data-layer="dark" className="dark"><Room /></div>
      </div>
      <Note example>{keep(t.caption)}</Note>
    </Section>
  );
}
