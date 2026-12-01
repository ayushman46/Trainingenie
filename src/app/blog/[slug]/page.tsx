import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/tg/breadcrumbs";
import { ClosingBand } from "@/components/tg/closing-band";
import { Container } from "@/components/tg/container";
import { Label } from "@/components/tg/label";
import { ProgrammeCards } from "@/components/tg/programme-cards";
import { Section } from "@/components/tg/section";
import { HEAD, SectionHead } from "@/components/tg/section-head";
import { TocNav } from "@/components/utility/toc-nav";
import { ARTICLES } from "@/content/articles";
import { COMPANY_NAME, COURSES, SITE_URL } from "@/data";
import { breadcrumbJsonLd, jsonLd, ORGANIZATION_ID, pageMetadata } from "@/lib/seo";

export function generateStaticParams() { return ARTICLES.map((article) => ({ slug: article.slug })); }
// Only the articles above exist: any other path under /blog is the site's 404.
export const dynamicParams = false;
export function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> { return params.then(({ slug }) => { const article = ARTICLES.find((item) => item.slug === slug); if (!article) return {}; const path = `/blog/${article.slug}`; const base = pageMetadata(article.metaTitle, article.description, path); return { ...base, openGraph: { ...base.openGraph, type: "article", publishedTime: article.published, modifiedTime: article.updated } }; }); }

// The comparison table inside an article body, set as a ruled paper table: a hairline frame, padded cells, mono
// column heads on the deeper cream, and the row heads in ink. The table's own markup lives with the article text.
const articleTable = "[&_table]:border [&_table]:border-border [&_table]:bg-surface [&_:is(th,td)]:!px-4 [&_tbody_tr:last-child>*]:border-b-0 [&_thead_th]:bg-tint [&_thead_th]:type-mono [&_thead_th]:text-muted-foreground [&_td]:text-copy";
// "2026-11-23" -> "23 November 2026", without depending on the build machine's time zone.
function longDate(iso: string) { const [year, month, day] = iso.split("-").map(Number); return `${day} ${["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][month - 1]} ${year}`; }

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = ARTICLES.find((item) => item.slug === slug);
  if (!article) notFound();
  const url = `${SITE_URL}/blog/${article.slug}`;
  const programmes = article.courses.map((courseSlug) => COURSES.find((course) => course.slug === courseSlug)).filter((course) => course !== undefined);

  const crumbs = [{ label: "Blog", href: "/blog" }, { label: article.title }];

  return <>
    {/* The opening: the h1, then the answer as the first thing under it in the page's raw HTML, set apart in a
        deep maroon card so it can be read (and lifted) whole. */}
    <header className="bg-background">
      <Container className="pb-10 pt-8 sm:pt-10 md:pb-14 lg:pb-16 lg:pt-12">
        <Breadcrumbs items={crumbs} />
        <div className="mt-8 grid gap-y-8 lg:mt-12 lg:grid-cols-12 lg:items-end lg:gap-x-10">
          <div className="lg:col-span-7">
            <Label>Blog</Label>
            <h1 className="mt-5 max-w-[18ch] type-display text-foreground">{article.title}</h1>
            <p className="mt-7 type-mono text-muted-foreground">Updated {longDate(article.updated)} <span aria-hidden="true" className="mx-1 text-border-strong">/</span> By {COMPANY_NAME}</p>
          </div>
          <div className="bg-night p-5 text-night-foreground sm:p-8 lg:col-span-5">
            <Label boxed>The short answer</Label>
            <p className="mt-5 text-[1.0625rem] leading-[1.5] text-night-foreground sm:text-[1.125rem]">{article.answer}</p>
          </div>
        </div>
      </Container>
      {breadcrumbJsonLd(crumbs)}
    </header>

    <Section divider size="none" className="pb-12 pt-6 md:pb-20 md:pt-8 lg:py-20">
      <div className="grid gap-y-10 lg:grid-cols-12 lg:gap-x-10">
        <div className="lg:col-span-3">
          <div className="lg:sticky lg:top-[116px]">
            <TocNav items={article.sections.map(({ id, heading }) => ({ id, label: heading }))} label="In this article" />
          </div>
        </div>

        <article className="min-w-0 lg:col-span-8 lg:col-start-5">
          {article.sections.map((section, index) => <div key={section.id} id={section.id} className="scroll-mt-28 border-t border-border pt-8 max-lg:first:border-t-0 max-lg:first:pt-0 [&+&]:mt-12">
            <p aria-hidden="true" className="type-mono tabular-nums text-muted-foreground">{String(index + 1).padStart(2, "0")}</p>
            <h2 className="mt-3 type-h3 text-foreground">{section.heading}</h2>
            <div className={`mt-4 space-y-4 type-body text-copy [&>p]:max-w-measure [&>ul]:max-w-measure ${articleTable}`}>{section.body}</div>
          </div>)}

          <p className="mt-12 max-w-measure border-t border-border pt-6 type-fine text-muted-foreground">Framework facts checked against PeopleCert&apos;s published material on {article.checked}. {article.note}</p>
        </article>
      </div>
    </Section>

    {/* The programme pages the article is about, as the site's programme cards. */}
    {programmes.length > 0 && <Section tone="tint" labelledBy="related-training">
      <SectionHead id="related-training" layout="stack" label="Programmes" title="Related training" />
      <ProgrammeCards courses={programmes} className={HEAD.body} />
    </Section>}

    <ClosingBand />

    {jsonLd({ "@context": "https://schema.org", "@type": "Article", "@id": `${url}#article`, headline: article.title, description: article.description, abstract: article.answer, url, mainEntityOfPage: url, datePublished: article.published, dateModified: article.updated, inLanguage: "en-IN", author: { "@id": ORGANIZATION_ID }, publisher: { "@id": ORGANIZATION_ID }, image: `${SITE_URL}/opengraph-image`, about: programmes.map((course) => ({ "@type": "Thing", name: course.title.replace(/ Training$/, "") })) })}
  </>;
}
