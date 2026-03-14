"use client";

import { useState } from "react";

function buildGoogleMapsUrl(origin: string, destination: string): string {
  const params = new URLSearchParams({
    api: "1",
    origin: origin.trim(),
    destination: destination.trim(),
    travelmode: "transit",
  });
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

export default function SafeRoutePage() {
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (origin.trim() && destination.trim()) {
      setSubmitted(true);
    }
  }

  const mapsUrl =
    origin.trim() && destination.trim()
      ? buildGoogleMapsUrl(origin, destination)
      : null;

  return (
    <div className="min-h-screen bg-[#FAF8F5] py-10">
      <div className="mx-auto max-w-xl px-4">
        <h1 className="text-2xl font-semibold text-[#1C1917]">Safe route</h1>
        <p className="mt-2 text-[#57534e]">
          Enter your starting location and the venue. We&apos;ll open Google Maps with the route.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          <div>
            <label htmlFor="origin" className="block text-sm font-medium text-[#1C1917]">
              Starting location
            </label>
            <input
              id="origin"
              type="text"
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              placeholder="e.g. Edinburgh Waverley"
              className="mt-1 w-full rounded-lg border border-[#e5e2dd] bg-white px-4 py-3 text-[#1C1917] placeholder:text-[#78716c] focus:border-[#1C1917] focus:outline-none focus:ring-1 focus:ring-[#1C1917]"
            />
          </div>
          <div>
            <label htmlFor="destination" className="block text-sm font-medium text-[#1C1917]">
              Venue name or address
            </label>
            <input
              id="destination"
              type="text"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="e.g. Traverse Theatre, Edinburgh"
              className="mt-1 w-full rounded-lg border border-[#e5e2dd] bg-white px-4 py-3 text-[#1C1917] placeholder:text-[#78716c] focus:border-[#1C1917] focus:outline-none focus:ring-1 focus:ring-[#1C1917]"
            />
          </div>
          <button
            type="submit"
            disabled={!origin.trim() || !destination.trim()}
            className="w-full rounded-lg bg-[#1C1917] px-4 py-3 text-sm font-medium text-[#FAF8F5] hover:bg-[#2d2a26] disabled:opacity-50"
          >
            Find my route
          </button>
        </form>

        {submitted && mapsUrl && (
          <div className="mt-8 rounded-lg border border-[#e5e2dd] bg-white p-5 shadow-sm">
            <h2 className="text-lg font-semibold text-[#1C1917]">Your route</h2>
            <p className="mt-2 text-sm text-[#57534e]">
              From <strong>{origin.trim()}</strong> to <strong>{destination.trim()}</strong>.
            </p>
            <p className="mt-2 text-sm text-[#57534e]">
              Open Google Maps for directions and journey time.
            </p>
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-block rounded-lg bg-[#1C1917] px-4 py-2 text-sm font-medium text-[#FAF8F5] hover:bg-[#2d2a26]"
            >
              Open Google Maps →
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
