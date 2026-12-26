import { Routes, Route, useLocation } from "react-router-dom";
import { useEffect, useRef, useState } from "react";

import TopBar from "./components/TopBar";
import Header from "./components/Header";
import Footer from "./components/Footer";
import PwaPrompt from "./components/PwaPrompt";
import ScrollProgress from "./components/ScrollProgress";
import Icon from "./components/Icon";
import LaneWipe from "./components/LaneWipe";
import { prefersStill } from "./motion";

import Home from "./pages/Home";
import About from "./pages/About";
import Events from "./pages/Events";
import EventDetail from "./pages/EventDetail";
import Leagues from "./pages/Leagues";
import SectionWars from "./pages/SectionWars";
import Achievements from "./pages/Achievements";
import Gallery from "./pages/Gallery";
import Media from "./pages/Media";
import Facilities from "./pages/Facilities";
import CaseStudies from "./pages/CaseStudies";
import Committee from "./pages/Committee";
import Contact from "./pages/Contact";
import Sports from "./pages/Sports";
import Sponsors from "./pages/Sponsors";
import OtherEvents from "./pages/OtherEvents";
import NotFound from "./pages/NotFound";

// Holds the old page on screen until the track lanes have covered it, then
// swaps in the new one. Changes within a page (tabs, filters) skip the wipe.
function useLaneWipe() {
  const location = useLocation();
  const [shown, setShown] = useState(location);
  const [phase, setPhase] = useState("");
  const latest = useRef(location);
  const samePage = location.pathname === shown.pathname;

  useEffect(() => {
    latest.current = location;
  }, [location]);

  useEffect(() => {
    if (samePage) return undefined;
    const swap = () => {
      setShown(latest.current);
      window.scrollTo({ top: 0, behavior: "instant" });
    };
    const still = prefersStill();
    const start = window.setTimeout(() => (still ? swap() : setPhase("in")), 0);
    const cover = still
      ? 0
      : window.setTimeout(() => {
          swap();
          setPhase("out");
        }, 440);
    return () => {
      window.clearTimeout(start);
      window.clearTimeout(cover);
    };
  }, [samePage, location.pathname]);

  useEffect(() => {
    if (phase !== "out") return undefined;
    const done = window.setTimeout(() => setPhase(""), 500);
    return () => window.clearTimeout(done);
  }, [phase]);

  return [samePage ? location : shown, phase];
}

// Floating "back to top" button — appears once the user scrolls down.
function BackToTop() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 600);

    window.addEventListener("scroll", onScroll, { passive: true });

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Back to top"
      className={`fixed bottom-5 right-5 z-50 grid h-11 w-11 place-items-center rounded-full bg-brand text-white shadow-lg ring-1 ring-white/10 transition-all duration-300 hover:bg-brand-600 dark:bg-surface-2 ${
        show
          ? "translate-y-0 opacity-100"
          : "pointer-events-none translate-y-4 opacity-0"
      }`}
    >
      <Icon name="arrowUp" className="h-5 w-5" />
    </button>
  );
}

export default function App() {
  const [page, phase] = useLaneWipe();

  return (
    <div className="flex min-h-dvh flex-col bg-white dark:bg-night">
      <ScrollProgress />
      <TopBar />
      <Header />

      <div className="flex-1">
        <Routes location={page}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/events" element={<Events />} />
          <Route path="/events/:slug" element={<EventDetail />} />
          <Route path="/leagues" element={<Leagues />} />
          <Route path="/section-wars" element={<SectionWars />} />
          <Route path="/achievements" element={<Achievements />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/media" element={<Media />} />
          <Route path="/facilities" element={<Facilities />} />
          <Route path="/case-studies" element={<CaseStudies />} />
          <Route path="/committee" element={<Committee />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/sports" element={<Sports />} />
          <Route path="/sponsors" element={<Sponsors />} />
          <Route path="/other-events" element={<OtherEvents />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>

      <Footer />
      <BackToTop />
      <PwaPrompt />
      <LaneWipe phase={phase} />
    </div>
  );
}
