import Link from "next/link";
import { getDict, type Locale } from "@/lib/i18n";
import { CACHE_TAGS, serverGet } from "@/lib/server-api";
import { SOLUTION_LABELS } from "@/lib/solutions-text";
import type { SolutionCategory } from "@/redux/fetchers/solution/solutionApi";
import { FadeLeft, FadeRight } from "@/components/Motion";
import SolutionsGrid from "./SolutionsGrid";

/** Homepage section: active categories with "show on homepage" switched on, in admin order. */
export default async function HomeSolutions({ lang }: { lang: Locale }) {
  const categories = await serverGet<SolutionCategory[] | null>(
    "/solutions/categories?home=true",
    null,
    [CACHE_TAGS.solutions],
  );
  // Nothing published for the homepage: hide the section instead of showing an empty block.
  if (categories && categories.length === 0) return null;
  const L = SOLUTION_LABELS[lang];
  return (
    <section className="solx-section" aria-labelledby="home-solutions-title">
      <div className="container">
        <div className="cats-head">
          <FadeRight>
            <p className="eyebrow cats-eyebrow">{L.eyebrow}</p>
            <h2 id="home-solutions-title" className="cats-title">
              {L.title}
            </h2>
          </FadeRight>
          <FadeLeft>
            <Link href={`/${lang}/solutions`} className="cats-viewall">
              {getDict(lang).common.viewAll} →
            </Link>
          </FadeLeft>
        </div>
        <SolutionsGrid categories={categories} lang={lang} />
      </div>
    </section>
  );
}
