// "R1 250" with a narrow no-break space, the way South African prices are written.
export const zar = (n: number) =>
  "R" + Math.round(n).toLocaleString("en-ZA").replace(/[\s,]/g, "\u202f");
