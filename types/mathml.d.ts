// @types/react does not declare MathML elements yet. Browsers render MathML
// natively (used for the band-score formula); declare the tags we use.
import type { DetailedHTMLProps, HTMLAttributes } from "react";

type MathMLProps = DetailedHTMLProps<
  HTMLAttributes<MathMLElement>,
  MathMLElement
>;

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      math: MathMLProps & { display?: "block" | "inline" };
      mfrac: MathMLProps;
      mrow: MathMLProps;
      mi: MathMLProps;
      mn: MathMLProps;
      mo: MathMLProps;
    }
  }
}
