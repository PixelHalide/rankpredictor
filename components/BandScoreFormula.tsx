// The MET band-score formula as native MathML (rendered by the browser, no math
// library). Inherits text colour, so it follows the light/dark theme.
//   ((M / 240) × 100 + (B / 10) × 100) / 2
const BandScoreFormula = () => (
  <math
    display="block"
    aria-label="Band score equals M over 240 times 100, plus B over 10 times 100, all divided by 2"
    className="text-lg"
  >
    <mfrac>
      <mrow>
        <mo>(</mo>
        <mfrac>
          <mi>M</mi>
          <mn>240</mn>
        </mfrac>
        <mo>×</mo>
        <mn>100</mn>
        <mo>)</mo>
        <mo>+</mo>
        <mo>(</mo>
        <mfrac>
          <mi>B</mi>
          <mn>10</mn>
        </mfrac>
        <mo>×</mo>
        <mn>100</mn>
        <mo>)</mo>
      </mrow>
      <mn>2</mn>
    </mfrac>
  </math>
);

export default BandScoreFormula;
