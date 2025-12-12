"use client";

import { useState, useMemo, useRef } from "react";
import Cameras from "./components/Cameras";
import { CameraFeature } from "./types/types";
import Image from "next/image";

const FINNISH_CITIES = [
  "Helsinki",
  "Espoo",
  "Vantaa",
  "Tampere",
  "Turku",
  "Oulu",
  "Jyväskylä",
  "Kuopio",
  "Lahti",
  "Pori",
  "Kouvola",
  "Joensuu",
  "Lappeenranta",
  "Hämeenlinna",
  "Vaasa",
  "Seinäjoki",
  "Rovaniemi",
  "Mikkeli",
  "Kotka",
  "Salo",
  "Inkoo",
];

export default function Home() {
  const [input, setInput] = useState("");
  const [selectedCity, setSelectedCity] = useState<string | null>(null);
  const [cameras, setCameras] = useState<CameraFeature[]>([]);
  const [notFound, setNotFound] = useState(false);
  const [suggestionsVisible, setSuggestionsVisible] = useState(true);
  const [loading, setLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);

  const resultRef = useRef<HTMLDivElement | null>(null);

  // Suggestions dropdown
  const suggestions = useMemo(() => {
    if (!input.trim()) return [];
    const q = input.toLowerCase();
    return FINNISH_CITIES.filter((city) =>
      city.toLowerCase().startsWith(q)
    ).slice(0, 8);
  }, [input]);

  // Run the search
  const runSearch = async (city: string) => {
    const formatted = city.trim();
    if (!formatted) return;

    setNotFound(false);
    setSelectedCity(formatted);
    setLoading(true);

    try {
      const res = await fetch(
        `/api/cameras?city=${encodeURIComponent(formatted)}`
      );

      if (!res.ok) {
        setCameras([]);
        setNotFound(true);
        setLoading(false);
        return;
      }

      const data = await res.json();
      const cameraData: CameraFeature[] = data.cameras || [];

      setCameras(cameraData);
      setSuggestionsVisible(false);
      setNotFound(cameraData.length === 0);

      // Scroll to results after a brief delay to ensure rendering
      setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    } catch (err) {
      console.error("fetch /api/cameras error", err);
      setCameras([]);
      setNotFound(true);
    } finally {
      setLoading(false);
      setShowResults(true);
    }
  };

  const handleEnter = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") runSearch(input);
  };

  return (
    <main className="w-full h-full">
      {/* HEADER */}
      <div
        id="header"
        className="h-full w-full flex flex-col justify-center items-center p-10"
      >
        <div className="flex flex-col w-auto gap-10 z-10">
          <h1 className="text-3xl md:text-5xl uppercase font-inter font-medium">
            Liikennekamera<span className="font-extrabold">haku</span>
          </h1>

          {/* Input + Button */}
          <div className="font-inter flex justify-center items-center gap-3 relative">
            <input
              placeholder="Etsi kaupunki (esim. Helsinki)"
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                setSelectedCity(null);
                setNotFound(false);
                setSuggestionsVisible(true);
              }}
              onKeyDown={handleEnter}
              className="appearance-none p-4 grow rounded focus:rounded-t caret-slate-600
                         focus:outline-none focus:border-blue-300 border-slate-600 border-b-4 
                         bg-white transition-all duration-300 ease-in-out"
            />

            <button
              onClick={() => runSearch(input)}
              className="p-4 border-b-4 border-slate-600 w-32 bg-slate-600 text-white rounded uppercase transition-all font-semibold hover:scale-95 hover:bg-blue-300 delay-100 cursor-pointer"
            >
              Hae
            </button>

            {/* Suggestions */}
            {suggestionsVisible && suggestions.length > 0 && (
              <ul className="absolute top-20 w-full bg-white rounded z-10 shadow-lg">
                {suggestions.map((city) => (
                  <li
                    key={city}
                    onClick={() => {
                      setInput(city);
                      runSearch(city);
                    }}
                    className="p-4 cursor-pointer hover:bg-gray-100 hover:rounded"
                  >
                    {city}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
        <div className="absolute h-full w-full">
          <p className="font-inter absolute z-20 bottom-0 p-5 text-xs opacity-50">
            Kuva Voutilainen Erkki 1961, Museovirasto
          </p>
          <div className="bg-linear-to-b from-blue-300/70 to-slate-600/30 h-full w-full z-5 absolute"></div>
          <Image
            src="/museovirasto.A0C062062A73731F1F90C5A71C60010B-0-master.jpg"
            alt="Tie 185 Oulunsano Lentokentäntie"
            fill
            sizes="100vw"
            className="z-0 object-cover grayscale absolute"
          />
        </div>
      </div>
      {/* RESULTS */}
      {showResults && (
        <div
          id="results"
          ref={resultRef}
          className="min-h-full flex flex-col items-center px-10 pt-10 pb-20 bg-linear-to-r from-slate-900 via-black to-slate-950"
        >
          {loading && <p className="text-white">Haetaan kameroita…</p>}

          {notFound && !loading && (
            <p className="text-red-600">
              Kaupunkia <strong>"{selectedCity}"</strong> ei löytynyt.
            </p>
          )}

          {selectedCity && !notFound && cameras.length === 0 && !loading && (
            <p className="text-gray-500">
              Kameroita ei löytynyt läheltä <strong>{selectedCity}</strong>.
            </p>
          )}

          {cameras.length > 0 && (
            <div className="w-full">
              <Cameras cameras={cameras} />
            </div>
          )}
        </div>
      )}
    </main>
  );
}
