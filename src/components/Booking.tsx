"use client";

import { useFormatter, useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState, useSyncExternalStore, useTransition, type FormEvent, type ReactNode } from "react";
import { book, type BookingResult } from "@/app/actions/book";
import { bookableDays, DAYS_AHEAD, MAX_PEOPLE, TIMES, todayInHoiAn } from "@/content/booking";
import { Mark } from "./Brand";

const never = () => () => {};

type Choice = { day: number; time: number; people: number };
type Guest = { name: string; phone: string; email: string; website: string };
// Remembered while the page is rebuilt in the other language.
const remembered: { choice: Choice; guest: Guest } = {
  choice: { day: 0, time: 1, people: 2 },
  guest: { name: "", phone: "", email: "", website: "" },
};

export function Booking() {
  const t = useTranslations("booking");
  const format = useFormatter();
  const locale = useLocale();
  // The date is only known in the browser, because the page itself is built ahead of time.
  const today = useSyncExternalStore<string | null>(never, todayInHoiAn, () => null);
  const [choice, setChoice] = useState(remembered.choice);
  const [guest, setGuest] = useState(remembered.guest);
  const [reserved, setReserved] = useState(false);
  const [error, setError] = useState<Exclude<BookingResult, "ok"> | null>(null);
  const [sending, startSending] = useTransition();

  useEffect(() => {
    remembered.choice = choice;
    remembered.guest = guest;
  }, [choice, guest]);

  const pick = (key: keyof Choice, value: number) => {
    setChoice({ ...choice, [key]: value });
    setReserved(false);
    setError(null);
  };
  const type = (key: keyof Guest, value: string) => {
    setGuest({ ...guest, [key]: value });
    setError(null);
  };

  const dates = today ? bookableDays(today) : [];
  const days = dates.map((date) => new Date(`${date}T00:00:00Z`));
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

  const send = (e: FormEvent) => {
    e.preventDefault();
    if (sending || reserved || !dates[choice.day]) return;
    setError(null);
    startSending(async () => {
      try {
        const result = await book({
          ...guest,
          day: dates[choice.day],
          time: TIMES[choice.time],
          people: choice.people,
          locale,
        });
        if (result === "ok") setReserved(true);
        else setError(result);
      } catch {
        setError("failed");
      }
    });
  };

  const workshop = t("kinusaiga");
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
          <form id="booking-form" className="who" onSubmit={send}>
            <label>
              {t("name")}
              <input required maxLength={80} autoComplete="name" value={guest.name} onChange={(e) => type("name", e.target.value)} />
            </label>
            <label>
              {t("phone")}
              <input required type="tel" maxLength={40} autoComplete="tel" value={guest.phone} onChange={(e) => type("phone", e.target.value)} />
            </label>
            <label>
              {t("email")}
              <input type="email" maxLength={120} autoComplete="email" value={guest.email} onChange={(e) => type("email", e.target.value)} />
            </label>
            <input className="trap" tabIndex={-1} autoComplete="off" aria-hidden="true" value={guest.website} onChange={(e) => type("website", e.target.value)} />
          </form>
        </div>
        <Ticket
          reserved={reserved}
          front={
            <>
              <Mark />
              <strong>{workshop}</strong>
              {details}
              {error && (
                <span className="note" role="alert">
                  {t(error)}
                </span>
              )}
              <button className="dk" type="submit" form="booking-form" disabled={sending}>
                {sending ? t("sending") : t("reserve")}
              </button>
            </>
          }
          back={
            <>
              <Mark />
              <strong>{t("done")}</strong>
              <span>{workshop}</span>
              {details}
              <span className="note">{t("received")}</span>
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