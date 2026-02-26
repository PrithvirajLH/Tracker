import { NextResponse } from "next/server";

const ZENQUOTES_URL = "https://zenquotes.io/api/random";

export async function GET() {
  try {
    const res = await fetch(ZENQUOTES_URL, { cache: "no-store" });
    if (!res.ok) throw new Error(`ZenQuotes returned ${res.status}`);
    const data = await res.json();
    const quote = data?.[0];
    if (!quote?.q || !quote?.a) throw new Error("Unexpected response shape");
    return NextResponse.json({ text: quote.q, author: quote.a });
  } catch {
    return NextResponse.json(
      { text: null, author: null, error: "Failed to fetch quote" },
      { status: 502 }
    );
  }
}
