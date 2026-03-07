"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { User } from "@supabase/supabase-js";
import { fetchAirlineDetails } from "@/lib/airlines";
import {
  MapPin,
  Calendar,
  Search,
  Crosshair,
  Sparkles,
  Plane,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function RemindersPage() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const supabase = createClient();

  // Form State
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [date, setDate] = useState("");
  const [targetPrice, setTargetPrice] = useState("");

  // Autocomplete State
  const [originSuggestions, setOriginSuggestions] = useState<any[]>([]);
  const [destSuggestions, setDestSuggestions] = useState<any[]>([]);
  const [searchingOrigin, setSearchingOrigin] = useState(false);
  const [searchingDest, setSearchingDest] = useState(false);

  // Flight Search Results State
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [searchingFlights, setSearchingFlights] = useState(false);
  const [selectedFlight, setSelectedFlight] = useState<any | null>(null);
  const [userCurrency, setUserCurrency] = useState("USD");
  const [currencySymbol, setCurrencySymbol] = useState("$");
  const getCurrencySymbol = (currencyCode: string) => {
    try {
      const formatter = new Intl.NumberFormat(undefined, {
        style: "currency",
        currency: currencyCode,
        currencyDisplay: "symbol",
      });
      const parts = formatter.formatToParts(100);
      const symbol = parts.find((p) => p.type === "currency")?.value;
      return symbol || currencyCode;
    } catch {
      return currencyCode;
    }
  };

  const [airlineCache, setAirlineCache] = useState<Record<string, any>>({});
  const [userLocation, setUserLocation] = useState<any>(null);
  const [showNotification, setShowNotification] = useState<string | null>(null);

  // Active Reminders
  const [reminders, setReminders] = useState([
    {
      id: "1",
      origin: "JFK",
      destination: "LHR",
      date: "2026-06-15",
      targetPrice: 400,
      isActive: true,
    },
    {
      id: "2",
      origin: "SFO",
      destination: "HND",
      date: "2026-09-10",
      targetPrice: 650,
      isActive: true,
    },
  ]);

  useEffect(() => {
    const checkUser = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) router.push("/auth");
      else {
        setUser(session.user);
        // Fetch existing reminders from API
        try {
          const res = await fetch(
            `http://localhost:8001/reminders?userId=${session.user.id}`,
          );
          if (res.ok) {
            const data = await res.json();
            setReminders(data);
          }
        } catch (e) {
          console.error("Failed to fetch reminders:", e);
        }
      }
      setLoading(false);
    };
    const setupLocationAndCurrency = async () => {
      try {
        const res = await fetch("https://ipapi.co/json/");
        const data = await res.json();
        console.log("data", data);

        if (data && !data.error) {
          setUserLocation(data);
          setUserCurrency(data.currency || "USD");
          setCurrencySymbol(getCurrencySymbol(data.currency || "USD"));

          // Smart pre-fill origin if user hasn't entered anything
          if (!origin && data.city) {
            // Mock mapping for common cities to IATA
            const cityToIata: Record<string, string> = {
              London: "LHR",
              "New York": "JFK",
              "San Francisco": "SFO",
              Kolkata: "CCU",
              Bangalore: "BLR",
              Mumbai: "BOM",
              Delhi: "DEL",
              Dubai: "DXB",
              Singapore: "SIN",
            };
            if (cityToIata[data.city]) {
              setOrigin(cityToIata[data.city]);
            }
          }
        }
      } catch (e) {
        console.error("Location detection failed, falling back to locale", e);
        const detectedCurrency =
          Intl.NumberFormat().resolvedOptions().currency || "USD";
        setUserCurrency(detectedCurrency);
        setCurrencySymbol(getCurrencySymbol(detectedCurrency));
      }
    };

    checkUser();
    setupLocationAndCurrency();
  }, [router, supabase]);

  // Debounced API Search
  const searchAirports = async (keyword: string, isOrigin: boolean) => {
    if (keyword.length < 2) {
      if (isOrigin) setOriginSuggestions([]);
      else setDestSuggestions([]);
      return;
    }

    if (isOrigin) setSearchingOrigin(true);
    else setSearchingDest(true);

    try {
      const res = await fetch(`/api/airports?keyword=${keyword}`);
      const data = await res.json();
      if (isOrigin) setOriginSuggestions(data);
      else setDestSuggestions(data);
    } catch (e) {
      console.error(e);
    } finally {
      if (isOrigin) setSearchingOrigin(false);
      else setSearchingDest(false);
    }
  };

  useEffect(() => {
    const debounce = setTimeout(() => searchAirports(origin, true), 300);
    return () => clearTimeout(debounce);
  }, [origin]);

  useEffect(() => {
    const debounce = setTimeout(() => searchAirports(destination, false), 300);
    return () => clearTimeout(debounce);
  }, [destination]);

  const handleSearchFlights = async (e: React.FormEvent) => {
    e.preventDefault();
    setSearchingFlights(true);
    setSearchResults([]);
    setSelectedFlight(null);

    try {
      const res = await fetch(
        `/api/flights?origin=${origin}&destination=${destination}&date=${date}&currency=${userCurrency}`,
      );
      const data = await res.json();

      // Transform data to include "Source" mock info for diversity
      // In a real app, this would come from a meta-search API or multiple providers
      const augmentedData = (data || []).map((f: any, i: number) => {
        const basePrice = parseFloat(f.price.total);
        return {
          ...f,
          id: f.id || Math.random().toString(),
          offers: [
            {
              site: "Official Airline",
              price: basePrice,
              link: `https://www.google.com/flights#flt=${origin}.${destination}.${date};tt:oneway`,
            },
            {
              site: "Expedia",
              price: basePrice * (0.95 + Math.random() * 0.1),
              link: `https://www.expedia.com/Flights-Search?flight-type=oneway&mode=search&trip=oneway&leg1=from:${origin},to:${destination},departure:${date.replace(/-/g, "/")}&passengers=children:0,adults:1,seniors:0,infantinlap:Y`,
            },
            {
              site: "Skyscanner",
              price: basePrice * (0.94 + Math.random() * 0.1),
              link: `https://www.skyscanner.net/transport/flights/${origin.toLowerCase()}/${destination.toLowerCase()}/${date.replace(/-/g, "").slice(2)}/?adults=1`,
            },
            {
              site: "Booking.com",
              price: basePrice * (0.96 + Math.random() * 0.1),
              link: `https://flights.booking.com/flights/${origin}-${destination}/?type=ONEWAY&adults=1&cabinClass=ECONOMY&depart=${date}`,
            },
          ].sort((a, b) => a.price - b.price),
        };
      });

      setSearchResults(augmentedData);

      const uniqueCarriers = [
        ...new Set(
          augmentedData.flatMap(
            (f: any): string[] =>
              f.itineraries?.[0]?.segments?.map((s: any) => s.carrierCode) ||
              [],
          ),
        ),
      ] as string[];
      
      for (const code of uniqueCarriers) {
        const info = await fetchAirlineDetails(code);
        if (info) {
          setAirlineCache((prev) => ({ ...prev, [code]: info }));
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSearchingFlights(false);
    }
  };

  const handleCreateReminder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFlight || !user) return;

    const reminderData = {
      userId: user.id,
      origin:
        selectedFlight.itineraries?.[0]?.segments?.[0]?.departure?.iataCode ||
        origin,
      destination:
        selectedFlight.itineraries?.[0]?.segments?.slice(-1)[0]?.arrival
          ?.iataCode || destination,
      date:
        selectedFlight.itineraries?.[0]?.segments?.[0]?.departure?.at?.split(
          "T",
        )[0] || date,
      targetPrice: parseFloat(targetPrice),
    };

    try {
      const res = await fetch("http://localhost:8001/reminders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(reminderData),
      });

      if (res.ok) {
        const savedReminder = await res.json();
        setReminders([savedReminder, ...reminders]);
        setShowNotification(
          `Radar activated for ${reminderData.origin} → ${reminderData.destination}`,
        );
        setTimeout(() => setShowNotification(null), 3000);
      }
    } catch (err) {
      console.error("Failed to save reminder:", err);
    }

    // Reset selection and results
    setSelectedFlight(null);
  };

  const handleQuickAdd = async () => {
    if (!user) {
      router.push("/auth");
      return;
    }

    if (searchResults.length === 0) {
      setShowNotification("Search flights first to set a baseline.");
      setTimeout(() => setShowNotification(null), 3000);
      return;
    }

    // Find the absolute lowest price among all results
    const lowestFare = Math.min(...searchResults.map((f) => f.offers[0].price));
    const target = Math.floor(lowestFare * 0.9);

    const reminderData = {
      userId: user.id,
      origin: origin,
      destination: destination,
      date: date,
      targetPrice: target,
    };

    try {
      const res = await fetch("http://localhost:8001/reminders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(reminderData),
      });

      if (res.ok) {
        const savedReminder = await res.json();
        setReminders([savedReminder, ...reminders]);
        setShowNotification(`Radar locked at ${currencySymbol}${target}!`);
        setTimeout(() => setShowNotification(null), 3000);
      }
    } catch (err) {
      console.error("Failed to quick add reminder:", err);
    }
  };

  const formatDuration = (isoDuration: string) => {
    const match = isoDuration.match(/PT(?:(\d+)H)?(?:(\d+)M)?/);
    if (!match) return "";
    const hours = match[1] ? `${match[1]}h` : "";
    const minutes = match[2] ? `${match[2]}m` : "";
    return `${hours} ${minutes}`.trim();
  };

  const formatTime = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleTimeString(undefined, {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatDate = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
    });
  };

  const getFlightDetails = (flight: any) => {
    const itinerary = flight.itineraries?.[0];
    if (!itinerary?.segments?.length) return null;

    const segments = itinerary.segments;
    const firstSegment = segments[0];
    const lastSegment = segments[segments.length - 1];

    const departureTime = firstSegment.departure?.at;
    const arrivalTime = lastSegment.arrival?.at;
    const totalDuration = itinerary.duration;
    console.log("segments", segments);

    const carrierCodes = [...new Set(segments.map((s: any) => s.carrierCode))] as string[];

    const layovers =
      segments.length > 1
        ? segments.slice(0, -1).map((seg: any) => ({
            airport: seg.arrival?.iataCode,
            duration: seg.duration,
            arrivalTime: seg.arrival?.at,
            departureTime: segments[segments.indexOf(seg) + 1]?.departure?.at,
          }))
        : [];

    return {
      departureAirport: firstSegment.departure?.iataCode,
      arrivalAirport: lastSegment.arrival?.iataCode,
      departureTime,
      arrivalTime,
      totalDuration,
      layovers,
      isNonStop: segments.length === 1,
      stops: segments.length - 1,
      carrierCodes,
    };
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6">
        <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col pt-24 pb-12 px-6 relative overflow-hidden">
      {/* Dynamic Success Notification */}
      <AnimatePresence>
        {showNotification && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -50, scale: 0.9 }}
            className="fixed top-24 left-1/2 -translate-x-1/2 z-200 py-4 px-8 bg-primary text-background rounded-full font-bold shadow-2xl flex items-center gap-3 border border-white/20"
          >
            <Sparkles size={18} />
            {showNotification}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Antigravity Decorators */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[120px] mix-blend-screen pointer-events-none" />

      <div className="max-w-6xl mx-auto w-full z-10 grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* CREATE TRACKER FORM */}
        <div className="col-span-1 lg:col-span-5">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="mb-8"
          >
            <h1 className="text-4xl font-display font-bold text-foreground">
              Track Fares
            </h1>
            <p className="text-foreground/50 mt-2">
              Initialize a gravitational radar to detect massive price drops on
              your preferred routes.
            </p>
          </motion.div>

          <motion.form
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            onSubmit={handleSearchFlights}
            className="glass p-8 rounded-3xl border border-white/10 shadow-2xl relative"
          >
            {searchResults.length > 0 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  const lowestFlight = searchResults.reduce(
                    (min, curr) =>
                      curr.offers[0].price < min.offers[0].price ? curr : min,
                    searchResults[0],
                  );
                  setSelectedFlight(lowestFlight);
                  setTargetPrice(
                    Math.floor(lowestFlight.offers[0].price * 0.9).toString(),
                  );
                }}
                className="absolute top-[-10px] right-0 bg-primary/20 p-2.5 hover:bg-primary text-primary hover:text-background rounded-full text-[10px] font-bold uppercase tracking-widest transition-all flex items-center gap-2 border border-primary/20"
              >
                <Crosshair size={12} />
                Watch
              </button>
            )}
            <div className="space-y-6">
              <div className="relative">
                <label className="text-[10px] uppercase tracking-widest text-foreground/40 font-bold mb-2 flex items-center gap-2">
                  <MapPin size={12} /> Origin Airport
                </label>
                <div className="flex flex-col relative">
                  <input
                    required
                    value={origin}
                    onChange={(e) => setOrigin(e.target.value.toUpperCase())}
                    placeholder="e.g LHR / London"
                    className="w-full bg-background/50 border border-white/10 focus:border-primary/50 outline-none rounded-xl p-4 text-sm font-medium transition-colors"
                  />
                  {searchingOrigin && (
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                  )}

                  {/* Suggestions Popover */}
                  <AnimatePresence>
                    {originSuggestions.length > 0 && origin && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="absolute z-50 top-full mt-2 w-full bg-black/90 border border-white/10 backdrop-blur-xl rounded-xl shadow-2xl overflow-hidden max-h-48 overflow-y-auto"
                      >
                        {originSuggestions.map((s) => (
                          <div
                            key={s.id}
                            onClick={() => {
                              setOrigin(s.iataCode);
                              setOriginSuggestions([]);
                            }}
                            className="p-3 hover:bg-white/10 cursor-pointer text-sm font-medium border-b border-white/5 last:border-0 flex justify-between"
                          >
                            <span>{s.name}</span>
                            <span className="text-primary font-bold">
                              {s.iataCode}
                            </span>
                          </div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              <div className="relative">
                <label className="text-[10px] uppercase tracking-widest text-foreground/40 font-bold mb-2 flex items-center gap-2">
                  <MapPin size={12} /> Destination Airport
                </label>
                <div className="flex flex-col relative">
                  <input
                    required
                    value={destination}
                    onChange={(e) =>
                      setDestination(e.target.value.toUpperCase())
                    }
                    placeholder="e.g JFK / New York"
                    className="w-full bg-background/50 border border-white/10 focus:border-primary/50 outline-none rounded-xl p-4 text-sm font-medium transition-colors"
                  />
                  {searchingDest && (
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                  )}

                  {/* Suggestions Popover */}
                  <AnimatePresence>
                    {destSuggestions.length > 0 && destination && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="absolute z-50 top-full mt-2 w-full bg-black/90 border border-white/10 backdrop-blur-xl rounded-xl shadow-2xl overflow-hidden max-h-48 overflow-y-auto"
                      >
                        {destSuggestions.map((s) => (
                          <div
                            key={s.id}
                            onClick={() => {
                              setDestination(s.iataCode);
                              setDestSuggestions([]);
                            }}
                            className="p-3 hover:bg-white/10 cursor-pointer text-sm font-medium border-b border-white/5 last:border-0 flex justify-between"
                          >
                            <span>{s.name}</span>
                            <span className="text-primary font-bold">
                              {s.iataCode}
                            </span>
                          </div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest text-foreground/40 font-bold flex items-center gap-2">
                  <Calendar size={12} /> Date
                </label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-background/50 border border-white/10 focus:border-primary/50 outline-none rounded-xl p-4 text-sm font-medium transition-colors"
                />
              </div>

              <div className="flex gap-4">
                <button
                  type="submit"
                  disabled={searchingFlights}
                  className="flex-2 py-4 bg-primary text-background rounded-xl font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity active:scale-[0.98] disabled:opacity-50"
                >
                  {searchingFlights ? (
                    <div className="w-5 h-5 border-2 border-background border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <Search size={18} />
                      Search Fares
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.form>

          {/* RESULTS SECTION */}
          <AnimatePresence>
            {searchResults.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="mt-8 space-y-4"
              >
                <h3 className="text-sm uppercase tracking-widest text-foreground/40 font-bold px-2">
                  Current Fares Found
                </h3>
                {searchResults.map((flight) => {
                  const details = getFlightDetails(flight);
                  return (
                    <div
                      key={flight.id}
                      className="glass p-4 rounded-2xl border border-white/5 hover:border-primary/20 transition-all cursor-pointer group relative overflow-hidden"
                    >
                      <div className="flex justify-between items-center relative z-10">
                        <div
                          className="space-y-1 flex-1"
                          onClick={() => {
                            setSelectedFlight(flight);
                            setTargetPrice(
                              Math.floor(
                                flight.offers[0].price * 0.9,
                              ).toString(),
                            );
                          }}
                        >
                          {(() => {
                            const firstCarrier = details?.carrierCodes?.[0];
                            const airlineInfo = firstCarrier
                              ? airlineCache[firstCarrier]
                              : null;
                            const airlineNames = details?.carrierCodes?.map(
                              (code) => airlineCache[code]?.name || code,
                            ).join(", ");
                            return (
                              <div className="flex items-center gap-2 mb-1">
                                {airlineInfo?.logo && (
                                  <img
                                    src={airlineInfo.logo}
                                    alt={airlineInfo.name}
                                    className="h-5 w-auto object-contain"
                                  />
                                )}
                                <p className="text-xs font-bold text-primary uppercase tracking-tighter">
                                  {airlineNames} •{" "}
                                  {flight.offers[0].site}
                                </p>
                              </div>
                            );
                          })()}
                          <p className="text-lg font-bold">
                            {currencySymbol}
                            {flight.offers[0].price.toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </p>
                          {details && (
                            <div className="flex items-center gap-2 text-xs mt-2">
                              <span className="font-medium">
                                {details.departureAirport}
                              </span>
                              <span className="text-foreground/40">
                                {formatTime(details.departureTime)}
                              </span>
                              <span className="text-foreground/40">→</span>
                              <span className="font-medium">
                                {details.arrivalAirport}
                              </span>
                              <span className="text-foreground/40">
                                {formatTime(details.arrivalTime)}
                              </span>
                              <span className="text-primary/70 ml-2">
                                {formatDuration(details.totalDuration)}
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="text-right ml-6">
                          <p className="text-[10px] text-foreground/40 font-bold uppercase">
                            Stops
                          </p>
                          <p className="text-sm font-medium">
                            {details?.isNonStop
                              ? "Non-stop"
                              : `${details?.stops} stop${details && details.stops > 1 ? "s" : ""}`}
                          </p>
                        </div>
                      </div>
                      {details && details.layovers.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-white/5">
                          <p className="text-[10px] text-foreground/40 font-bold uppercase mb-2">
                            Layover{details.layovers.length > 1 ? "s" : ""}
                          </p>
                          <div className="space-y-2">
                            {details.layovers.map(
                              (layover: any, idx: number) => (
                                <div
                                  key={idx}
                                  className="flex items-center justify-between text-xs"
                                >
                                  <span className="font-medium">
                                    {layover.airport}
                                  </span>
                                  <span className="text-foreground/40">
                                    {formatTime(layover.arrivalTime)} -{" "}
                                    {formatTime(layover.departureTime)}
                                    <span className="text-primary/70 ml-2">
                                      ({formatDuration(layover.duration)})
                                    </span>
                                  </span>
                                </div>
                              ),
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* TRACKER MODAL / OVERLAY */}
        <AnimatePresence>
          {selectedFlight && (
            <div className="fixed inset-0 z-100 flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="glass p-8 rounded-3xl border border-white/10 max-w-md w-full shadow-2xl"
              >
                <div className="mb-6">
                  <h3 className="text-2xl font-display font-bold">
                    Initialize Radar
                  </h3>
                  <p className="text-foreground/50 text-sm">
                    Set your target strike price for this route.
                  </p>
                </div>

                <div className="space-y-6">
                  <div className="p-4 bg-white/5 rounded-2xl border border-white/5 space-y-4">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-foreground/40 mb-2 block text-center">
                        Price Comparison
                      </span>
                      <div className="space-y-2">
                        {selectedFlight.offers.map(
                          (offer: any, idx: number) => (
                            <div
                              key={idx}
                              className={`flex justify-between items-center p-3 rounded-xl border ${idx === 0 ? "bg-primary/10 border-primary/30" : "bg-white/5 border-white/5"}`}
                            >
                              <div className="flex flex-col">
                                <span className="text-sm font-bold">
                                  {offer.site}
                                </span>
                                {idx === 0 && (
                                  <span className="text-[10px] text-primary font-bold uppercase">
                                    Lowest Price
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-3">
                                <span className="text-lg font-mono font-bold">
                                  {currencySymbol}
                                  {offer.price.toLocaleString(undefined, {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2,
                                  })}
                                </span>
                                <a
                                  href={offer.link}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
                                >
                                  <Sparkles
                                    size={14}
                                    className="text-primary"
                                  />
                                </a>
                              </div>
                            </div>
                          ),
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-widest text-foreground/40 font-bold flex items-center gap-2">
                      <Crosshair size={12} /> Desired Price ({userCurrency})
                    </label>
                    <input
                      type="number"
                      required
                      value={targetPrice}
                      onChange={(e) => setTargetPrice(e.target.value)}
                      className="w-full bg-background border border-white/10 focus:border-primary/50 outline-none rounded-xl p-4 text-xl font-bold font-mono text-primary transition-colors"
                    />
                    <p className="text-[10px] text-foreground/30 italic font-medium px-1 text-center">
                      We will notify you the instant a provider hits this price
                      point.
                    </p>
                  </div>

                  <div className="flex gap-4 pt-2">
                    <button
                      onClick={() => setSelectedFlight(null)}
                      className="flex-1 py-4 bg-white/5 hover:bg-white/10 text-foreground rounded-xl font-bold transition-all"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleCreateReminder}
                      className="flex-1 py-4 bg-primary text-background rounded-xl font-bold shadow-lg shadow-primary/20 hover:opacity-90 transition-all"
                    >
                      Confirm Radar
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* ACTIVE REMINDERS LIST */}
        <div className="col-span-1 lg:col-span-7">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-6"
          >
            <h2 className="text-xl font-display font-bold border-b border-white/10 pb-4 flex items-center gap-3">
              <Sparkles size={20} className="text-primary" /> Active Radars
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <AnimatePresence>
                {reminders.map((rem) => (
                  <motion.div
                    key={rem.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    whileHover={{ y: -5 }}
                    className="glass p-6 rounded-3xl border border-white/10 hover:border-primary/30 transition-all shadow-xl shadow-black/20 group relative overflow-hidden"
                  >
                    <div className="absolute -bottom-10 -right-10 opacity-5 group-hover:opacity-10 transition-opacity rotate-45 pointer-events-none">
                      <Plane size={150} />
                    </div>

                    <div className="flex justify-between items-start mb-6 border-b border-white/5 pb-4">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl font-display font-bold text-foreground">
                          {rem.origin}
                        </span>
                        <div className="h-px w-8 bg-white/20" />
                        <span className="text-2xl font-display font-bold text-foreground">
                          {rem.destination}
                        </span>
                      </div>
                      <div
                        className={`w-3 h-3 rounded-full mt-2 shadow-[0_0_10px_rgba(255,255,255,0.8)] ${rem.isActive ? "bg-primary" : "bg-white/20"}`}
                      />
                    </div>

                    <div className="space-y-3 relative z-10">
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-foreground/40 uppercase tracking-widest text-[10px] font-bold">
                          Departure
                        </span>
                        <span className="font-mono">
                          {new Date(rem.date).toLocaleDateString(undefined, {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-foreground/40 uppercase tracking-widest text-[10px] font-bold">
                          Target Strike
                        </span>
                        <span className="text-primary font-bold text-xl">
                          {currencySymbol}
                          {rem.targetPrice}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
