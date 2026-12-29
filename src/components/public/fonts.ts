import { Fredoka, Nunito } from "next/font/google";

const fredoka = Fredoka({
  subsets: ["latin", "latin-ext"],
  weight: ["600", "700"],
  variable: "--font-fredoka",
  display: "swap",
});

const nunito = Nunito({
  subsets: ["latin", "latin-ext"],
  weight: ["500", "700"],
  variable: "--font-nunito",
  display: "swap",
});

export const fontVariables = `${fredoka.variable} ${nunito.variable}`;
