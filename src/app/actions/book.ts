"use server";

import { createClient } from "@supabase/supabase-js";
import { bookableDays, MAX_PEOPLE, TIMES } from "@/content/booking";

export type BookingInput = {
  day: string;
  time: string;
  people: number;
  name: string;
  phone: string;
  email: string;
  locale: string;
  /** Hidden field. People leave it empty; spam robots often fill it. */
  website: string;
};
export type BookingResult = "ok" | "invalid" | "duplicate" | "failed";

/** Runs on the server only, so the secret key never reaches the visitor. */
export async function book(input: BookingInput): Promise<BookingResult> {
  const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");
  const name = text(input?.name);
  const phone = text(input?.phone);
  const email = text(input?.email);
  const digits = phone.replace(/\D/g, "").length;

  if (text(input?.website)) return "failed";
  if (
    !name || name.length > 80 ||
    !/^\+?[\d\s().-]+$/.test(phone) || digits < 8 || digits > 15 ||
    (email && (email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) ||
    !bookableDays().includes(input.day) ||
    !TIMES.includes(input.time) ||
    !Number.isInteger(input.people) || input.people < 1 || input.people > MAX_PEOPLE
  ) {
    return "invalid";
  }

  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    console.error("Booking: the Supabase URL or secret key is missing.");
    return "failed";
  }

  const supabase = createClient(url, key, { auth: { persistSession: false } });
  const { error } = await supabase.from("bookings").insert({
    visit_date: input.day,
    visit_time: input.time,
    people: input.people,
    name,
    phone,
    email: email || null,
    locale: input.locale === "en" ? "en" : "vi",
  });
  if (!error) return "ok";
  if (error.code === "23505") return "duplicate";
  console.error("Booking:", error.code, error.message);
  return "failed";
}