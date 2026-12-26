import PageHeader from "../components/PageHeader";
import SecretaryContact from "../components/SecretaryContact";
import SocialLinks from "../components/SocialLinks";
import { institute } from "../data";

export default function Contact() {
  const heading = "text-xl font-extrabold text-ink dark:text-white";
  return (
    <>
      <PageHeader title="Contact" subtitle="Write to the Sports Committee, follow the season, or find us on campus." />

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_1.300fr] lg:px-8">
        <div className="space-y-9 text-gray-700 dark:text-slate-200">
          <section>
            <h2 className={heading}>Email</h2>
            <a
              href={`mailto:${institute.email}`}
              className="mt-2 block break-words font-display text-2xl font-extrabold text-brand underline decoration-gold decoration-4 underline-offset-4 sm:text-3xl dark:text-white"
            >
              {institute.email}
            </a>
          </section>
          <section>
            <h2 className={heading}>Secretary</h2>
            <div className="mt-2">
              <SecretaryContact />
            </div>
          </section>
          <section>
            <h2 className={heading}>Follow us</h2>
            <SocialLinks className="mt-3" />
          </section>
          <section>
            <h2 className={heading}>Address</h2>
            <address className="mt-2 not-italic">
              IIM Indore
              {institute.addressLines.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </address>
          </section>
        </div>

        <iframe
          title="Map of the IIM Indore campus"
          src={institute.mapEmbedUrl}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="h-[380px] w-full rounded-md bg-gray-100 lg:h-full dark:bg-surface"
          allowFullScreen
        />
      </div>
    </>
  );
}
