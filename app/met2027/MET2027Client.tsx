"use client";

import HowItWorksDropdown from "@/components/HowItWorksDropdown";
import Form from "./Form";

export default function MET2027Client() {
  return (
    <div className="space-y-8">
      <h1 className="font-display text-3xl font-normal tracking-tight text-foreground">
        MET 2027 Rank Predictor
      </h1>

      <Form />

      <HowItWorksDropdown />
    </div>
  );
}
