import MET2027Client from "./MET2027Client";
import HowItWorksDropdown from "../../components/HowItWorksDropdown";

export default function MET2027Page() {
  return (
    <div className="min-h-screen bg-slate-950/90 px-4 py-8 sm:px-6 lg:px-10">
      <div className="mx-auto w-full max-w-4xl">
        <HowItWorksDropdown />
        <MET2027Client />
      </div>
    </div>
  );
}
