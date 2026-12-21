import { Hero } from "./home/Hero";
import { Flagships } from "./home/Flagships";
import { WorkIndex } from "./home/WorkIndex";
import { Journey } from "./home/Journey";
import { AboutBrief } from "./home/AboutBrief";
import { WriteTo } from "./home/WriteTo";
import { useTitle } from "@/lib/useTitle";

export default function Home() {
  useTitle();
  return (
    <>
      <Hero />
      <Flagships />
      <WorkIndex />
      <Journey />
      <AboutBrief />
      <WriteTo />
    </>
  );
}
