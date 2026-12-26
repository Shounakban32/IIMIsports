import PageHeader from "../components/PageHeader";
import { SponsorLogos } from "../components/SponsorStrip";
import { institute, sponsorIntro, sponsors } from "../data";

export default function Sponsors() {
  return (
    <>
      <PageHeader title="Sponsors" subtitle={sponsorIntro} />
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        {sponsors.length > 0 && <SponsorLogos />}
        <section className={sponsors.length ? "mt-16" : ""}>
          <h2 className="max-w-2xl text-4xl font-extrabold text-ink sm:text-5xl dark:text-white">
            Put your name beside the pitch
          </h2>
          <p className="mt-4 max-w-xl text-gray-700 dark:text-slate-200">
            Back a tournament, a league or the contingent that travels for IIM Indore. Write to us and
            we will talk through what fits.
          </p>
          <a
            href={`mailto:${institute.email}?subject=Sponsoring%20IIM%20Indore%20sport`}
            className="mt-6 inline-block rounded-md bg-gold px-6 py-3 font-bold text-brand-700 transition hover:brightness-110"
          >
            Email the committee
          </a>
        </section>
      </div>
    </>
  );
}
