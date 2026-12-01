"use client";

import Link from "next/link";
import { EmblemDots } from "@/components/brand/emblem-dots";
import { EMBLEM_BY_PATH } from "@/components/brand/emblems";
import { Chip } from "@/components/sui/surfaces";
import { Tab, Tabs, TabsList, TabsPanel } from "@/components/sui/tabs";
import { HalftonePanel } from "./halftone-panel";
import { TextLink } from "./text-link";

export type AreaTab = { slug: string; href: string; short: string; title: string; meta: string; intro: string; topics: number; groups: { name: string; count: number }[]; sample: string[] };

// A tab reads the area's short name, except where the full title names more than the short name does
// ("Leadership and Soft Skills", where soft skills live), which is then shown in sentence case.
const tabLabel = (area: AreaTab) => (/soft skills/i.test(area.title) && !/soft skills/i.test(area.short) ? area.title.replace(/Soft Skills/, "soft skills") : area.short);

/**
 * The four training areas as tabs (Supply UI's Tabs, so arrow keys, focus and screen readers work):
 * a boxed maroon rail of area names, and under it the chosen area: what it covers, its topic groups
 * with their counts, example topics as chips and the link to the area page, beside a halftone panel
 * that carries the area's dot-matrix emblem and a paper card of its numbers.
 * Every panel is in the page's HTML, so search engines read all four areas, not only the open one.
 */
export function AreaTabs({ areas }: { areas: AreaTab[] }) {
  return <Tabs defaultValue={areas[0].slug} className="area-tabs">
    <TabsList aria-label="Training areas" className="w-full sm:w-fit">
      {areas.map((area) => <Tab key={area.slug} value={area.slug}>{tabLabel(area)}</Tab>)}
    </TabsList>
    {areas.map((area) => <TabsPanel key={area.slug} value={area.slug} keepMounted className="mt-8 lg:mt-10">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-x-10">
        <div className="lg:col-span-6">
          <p className="type-mono text-muted-foreground">{area.meta}</p>
          <h3 className="mt-3 max-w-[18ch] type-h2 text-foreground">{area.title}</h3>
          <p className="mt-5 max-w-measure type-lead text-copy">{area.intro}</p>
          <dl className="mt-8 grid max-w-[34rem] gap-x-8 border-t border-border sm:grid-cols-2">
            {area.groups.map((group) => <div key={group.name} className="flex items-baseline justify-between gap-3 border-b border-border py-3">
              <dt className="type-ui text-foreground">{group.name}</dt>
              <dd className="type-mono tabular-nums text-muted-foreground">{group.count}</dd>
            </div>)}
          </dl>
          <div className="mt-8"><TextLink href={area.href} arrow="right">Explore {area.short === "ISO and GRC" ? area.short : area.short.toLowerCase()} training</TextLink></div>
        </div>
        <Link href={area.href} tabIndex={-1} aria-hidden="true" className="group/tile block lg:col-span-6">
          {/* From sm the emblem sits behind the paper card, at the panel's lower right. On phones the card is nearly
              as wide as the panel and would cover it, so the emblem follows the card instead, whole and centred. */}
          <HalftonePanel className="flex flex-col gap-6 p-5 sm:min-h-[380px] sm:flex-row sm:items-stretch sm:gap-0 sm:p-8">
            <EmblemDots name={EMBLEM_BY_PATH[area.href]} tone="night" columns={34} className="order-last w-[62%] self-center opacity-90 sm:absolute sm:-bottom-6 sm:right-0 sm:-z-10 sm:order-none sm:size-[70%]" />
            <div className="flex w-full max-w-[19rem] flex-col self-start bg-surface p-5 shadow-[0_18px_40px_-18px_rgb(0_0_0/0.45)]">
              <p className="type-mono text-muted-foreground">{area.short}</p>
              <p className="mt-4 flex items-baseline gap-2"><span className="type-figure text-foreground">{area.topics}</span><span className="type-ui text-copy">topics</span></p>
              <div className="mt-5 flex flex-wrap gap-1.5 border-t border-border pt-4">
                {area.sample.map((topic) => <Chip key={topic} size="sm" className="border border-border">{topic}</Chip>)}
              </div>
            </div>
          </HalftonePanel>
        </Link>
      </div>
    </TabsPanel>)}
  </Tabs>;
}
