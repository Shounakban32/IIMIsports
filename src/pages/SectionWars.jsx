import PageHeader from "../components/PageHeader";
import StandingsTable from "../components/StandingsTable";
import SectionRace from "../components/SectionRace";
import { sectionWars } from "../data";

export default function SectionWars() {
  return (
    <>
      <PageHeader
        kicker={sectionWars.season}
        title={sectionWars.title}
        subtitle={sectionWars.description}
      />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <SectionRace />

        <div className="mt-12">
          <StandingsTable />
        </div>
      </div>
    </>
  );
}
