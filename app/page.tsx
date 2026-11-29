import { BySymbolCard } from "@/components/BySymbolCard";
import { ComparisonCard } from "@/components/ComparisonCard";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { HoldingsCard } from "@/components/HoldingsCard";
import { Hero } from "@/components/Hero";
import { MonthlyCard } from "@/components/MonthlyCard";
import { RulesCard } from "@/components/RulesCard";
import { TradesCard } from "@/components/TradesCard";
import { dashboard as d } from "@/lib/data";

export default function Home() {
  return (
    <>
      <Header asOf={d.asOf} generatedAt={d.generatedAt} />
      <Hero summary={d.summary} fx={d.fx} />
      <main className="mx-auto max-w-[1040px] px-5">
        <HoldingsCard holdings={d.holdings} />
        <RulesCard rules={d.rules} />
        <ComparisonCard year={d.year} yearStats={d.yearStats} series={d.series} />
        <MonthlyCard monthly={d.monthly} />
        <BySymbolCard year={d.year} items={d.bySymbol} />
        <TradesCard year={d.year} trades={d.trades} />
      </main>
      <Footer />
    </>
  );
}
