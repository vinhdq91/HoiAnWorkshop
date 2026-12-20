"use client";

import { useFormatter, useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Mark } from "./Brand";

/** Sample options. Replace with the real workshops and time slots. */
const WORKSHOPS = ["kinusaiga", "magnet"] as const;
const TIMES = ["9:00", "14:00", "17:00"];
const DAYS_AHEAD = 7;
const MAX_PEOPLE = 6;

const HOI_AN = "Asia/Ho_Chi_Minh";
const todayInHoiAn = () => new Intl.DateTimeFormat("en-CA", { timeZone: HOI_AN }).format(new Date());
const never = () => () => {};

type Choice = { workshop: number; day: number; time: number; people: number };
// Remembered while the page is rebuilt in the other language.
const remembered: { choice: Choice } = { choice: { workshop: 0, day: 0, time: 1, people: 2 } };

export function Booking() {
  const t = useTranslations("booking");
  const format = useFormatter();
  const locale = useLocale();
  // The date is only known in the browser, because the page itself is built ahead of time.
  const today = useSyncExternalStore<string | null>(never, todayInHoiAn, () => null);
  const [choice, setChoice] = useState(remembered.choice);
  const [reserved, setReserved] = useState(false);

  useEffect(() => {
    remembered.choice = choice;
  }, [choice]);

  const pick = (key: keyof Choice, value: number) => {
    setChoice({ ...choice, [key]: value });
    setReserved(false);
  };

  const days = today
    ? Array.from({ length: DAYS_AHEAD }, (_, i) => {
        const day = new Date(`${today}T00:00:00Z`);
        day.setUTCDate(day.getUTCDate() + 1 + i);
        return day;
      })
    : [];
  const showDay = (day: Date | undefined, style: "short" | "long") =>
    day
      ? format.dateTime(day, {
          timeZone: "UTC",
          weekday: style,
          day: "numeric",
          // "12/21" is ambiguous for visitors, so English spells the month.
          month: style === "short" && locale === "vi" ? "numeric" : style,
        })
      : "…";

  const workshop = t(WORKSHOPS[choice.workshop]);
  const details = (
    <>
      <hr />
      <span>
        {showDay(days[choice.day], "long")}
        <br />
        {TIMES[choice.time]}
        <br />
        {t("guests", { count: choice.people })}
      </span>
    </>
  );

  return (
    <section className="band bk" id="book">
      <div className="in bg">
        <div>
          <h2>{t("title")}</h2>
          <Options
            label={t("what")}
            options={WORKSHOPS.map((w) => t(w))}
            selected={choice.workshop}
            onPick={(i) => pick("workshop", i)}
          />
          <Options
            label={t("day")}
            options={Array.from({ length: DAYS_AHEAD }, (_, i) => showDay(days[i], "short"))}
            selected={choice.day}
            onPick={(i) => pick("day", i)}
          />
          <Options label={t("time")} options={TIMES} selected={choice.time} onPick={(i) => pick("time", i)} />
          <Options
            label={t("people")}
            options={Array.from({ length: MAX_PEOPLE }, (_, i) => String(i + 1))}
            selected={choice.people - 1}
            onPick={(i) => pick("people", i + 1)}
          />
        </div>
        <Ticket
          reserved={reserved}
          front={
            <>
              <Mark />
              <strong>{workshop}</strong>
              {details}
              <button className="dk" onClick={() => setReserved(true)}>
                {t("reserve")}
              </button>
            </>
          }
          back={
            <>
              <Mark />
              <strong>{t("done")}</strong>
              <span>{workshop}</span>
              {details}
              <span className="note">{t("prototype")}</span>
              <button className="ol" onClick={() => setReserved(false)}>
                {t("change")}
              </button>
            </>
          }
        />
      </div>
    </section>
  );
}

type OptionsProps = { label: string; options: string[]; selected: number; onPick: (i: number) => void };

function Options({ label, options, selected, onPick }: OptionsProps) {
  return (
    <fieldset>
      <legend>{label}</legend>
      <div className="ch">
        {options.map((option, i) => (
          <button key={i} aria-pressed={i === selected} onClick={() => onPick(i)}>
            {option}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

/** Two-sided card. Pressing its button moves keyboard focus to the side that is now showing. */
function Ticket({ reserved, front, back }: { reserved: boolean; front: ReactNode; back: ReactNode }) {
  const card = useRef<HTMLDivElement>(null);
  const pressed = useRef(false);

  useEffect(() => {
    if (!pressed.current) return;
    pressed.current = false;
    card.current
      ?.querySelector<HTMLElement>(reserved ? ".bk2 button" : ".ft button")
      ?.focus({ preventScroll: true });
  }, [reserved]);

  return (
    <div className="flip">
      <div
        className={`fl${reserved ? " on" : ""}`}
        ref={card}
        onClickCapture={(e) => {
          pressed.current = !!(e.target as Element).closest("button");
        }}
      >
        <div className="fc ft" inert={reserved}>
          {front}
        </div>
        <div className="fc bk2" role="status" inert={!reserved}>
          {back}
        </div>
      </div>
    </div>
  );
}
