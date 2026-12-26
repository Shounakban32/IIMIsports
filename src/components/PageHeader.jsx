import { useLocation } from "react-router-dom";
import { surfaceFor } from "../data";
import Breadcrumbs from "./Breadcrumbs";
import Court from "./Court";

const surfaces = {
  "/about": "football",
  "/achievements": "swimming",
  "/case-studies": "chess",
  "/committee": "basketball",
  "/contact": "tennis",
  "/events": "football",
  "/facilities": "badminton",
  "/gallery": "cricket",
  "/leagues": "frisbee",
  "/media": "volleyball",
  "/other-events": "snooker",
  "/section-wars": "swimming",
  "/sponsors": "basketball",
};

// Page banner. A court draws itself in perspective behind the title.
export default function PageHeader({ title, subtitle }) {
  const { pathname } = useLocation();

  return (
    <section className="relative overflow-hidden bg-brand-gradient text-white">
      <Court sport={surfaces[pathname] || surfaceFor(title)} className="banner-court" />
      <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
        <Breadcrumbs className="mb-5" />
        <h1 className="max-w-4xl text-5xl font-extrabold leading-[0.92] sm:text-6xl lg:text-7xl">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-5 max-w-lg text-base text-white/85">{subtitle}</p>
        )}
      </div>
    </section>
  );
}
