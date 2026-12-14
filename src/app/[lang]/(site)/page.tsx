import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { formatDay } from "@/lib/format";
import { getDict, isLocale } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import { CACHE_TAGS, serverGet } from "@/lib/server-api";
import { FadeLeft, FadeRight, FadeUp } from "@/components/Motion";
import PartnersCarousel from "@/components/PartnersCarousel";
import HeroBanner from "@/components/HeroBanner/HeroBanner";
import FeaturedProductsSlider from "@/components/FeaturedProductsSlider";
import HomeIndustries from "@/components/industries/HomeIndustries";
import logo_akronex from "@/assets/Logo/trimmed/akronex.png";
import logo_canon from "@/assets/Logo/trimmed/canon.png";
import logo_dell from "@/assets/Logo/trimmed/dell.png";
import logo_fanvil from "@/assets/Logo/trimmed/fanvil.png";
import logo_hp from "@/assets/Logo/trimmed/hp.png";
import logo_huawei from "@/assets/Logo/trimmed/huawei.png";
import logo_huaweiEkit from "@/assets/Logo/trimmed/huawei-ekit.png";
import logo_lenovo from "@/assets/Logo/trimmed/lenovo.png";
import logo_rubezh from "@/assets/Logo/trimmed/rubezh.png";
import logo_sauter from "@/assets/Logo/trimmed/sauter.png";
import logo_schneider from "@/assets/Logo/trimmed/schneider-electric.png";
import logo_yeastar from "@/assets/Logo/trimmed/yeastar.png";

const CLIENTS = [
  { name: "Akronex", src: logo_akronex },
  { name: "Canon", src: logo_canon },
  { name: "Dell", src: logo_dell },
  { name: "Fanvil", src: logo_fanvil },
  { name: "HP", src: logo_hp },
  { name: "Huawei", src: logo_huawei },
  { name: "Huawei eKit", src: logo_huaweiEkit },
  { name: "Lenovo", src: logo_lenovo },
  { name: "Rubezh", src: logo_rubezh },
  { name: "Sauter", src: logo_sauter },
  { name: "Schneider Electric", src: logo_schneider },
  { name: "Yeastar", src: logo_yeastar },
];

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getDict(lang);
  return pageMeta(lang, "", `Cyberspace — ${t.home.heroTitle}`, t.home.heroText);
}

type HomePartner = {
  id: number;
  name: string;
  logoUrl: string | null;
  websiteUrl: string | null;
  descEN: string | null;
  descAZ: string | null;
  descRU: string | null;
  categoryAZ: string | null;
  categoryEN: string | null;
  categoryRU: string | null;
  suppliesAZ: string | null;
  suppliesEN: string | null;
  suppliesRU: string | null;
};
type HomeNews = {
  id: number;
  slug: string;
  imageUrl: string | null;
  publishedAt: string | null;
  translations: { lang: string; title: string; excerpt: string | null }[];
};

const fetchActivePartners = () =>
  serverGet<HomePartner[]>("/partners/active", [], [CACHE_TAGS.partners]);
const fetchPublishedNews = () => serverGet<HomeNews[]>("/news/published", [], [CACHE_TAGS.news]);

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDict(lang);
  const h = t.home;
  const stats = [
    ["28+", h.statYears],
    ["100+", h.statBrands],
    ["1000+", h.statCustomers],
    ["50+", h.statTeam],
  ];
  const L = lang as "en" | "az" | "ru";

  const [partners, newsItems] = await Promise.all([
    fetchActivePartners(),
    fetchPublishedNews(),
  ]);

  return (
    <>
      <HeroBanner lang={lang} t={h} />

      {/* ── Featured Products (admin-selected) ── */}
      <FeaturedProductsSlider lang={L} />

      {/* ── Industries We Serve ── */}
      <HomeIndustries lang={L} />

      {/* ── Stats Band ── */}
      <section className="band">
        <div className="container band__inner">
          <FadeRight>
            <h2>{h.aboutTitle}</h2>
            <p>{h.aboutText}</p>
            <Link href={`/${lang}/about`} className="btn btn--primary">
              {h.aboutBtn}
            </Link>
          </FadeRight>
          <FadeLeft delay={0.08}>
            <dl className="stats">
              {stats.map(([n, l]) => (
                <div key={l}>
                  <dt>{n}</dt>
                  <dd>{l}</dd>
                </div>
              ))}
            </dl>
          </FadeLeft>
        </div>
      </section>

      {/* ── Partners ── */}
      {partners.length > 0 && (
        <section className="partners-section">
          <div className="container">
            <FadeUp className="cats-head">
              <div>
                <p className="eyebrow cats-eyebrow">
                  {
                    {
                      en: "Authorised reseller",
                      az: "Səlahiyyətli distribütor",
                      ru: "Авторизованный реселлер",
                    }[L]
                  }
                </p>
                <h2 className="cats-title">{h.partnersTitle}</h2>
              </div>
            </FadeUp>
            <FadeUp>
              <PartnersCarousel partners={partners} lang={lang} />
            </FadeUp>
          </div>
        </section>
      )}

      {/* ── News ── */}
      {newsItems.length > 0 && (
        <section className="container section">
          <FadeUp className="section__head">
            <h2>{h.newsTitle}</h2>
            <Link href={`/${lang}/news`} className="more">
              {t.common.viewAll} →
            </Link>
          </FadeUp>
          <div className="newsgrid">
            {newsItems.slice(0, 4).map((n, i) => {
              const trans =
                n.translations.find((tr) => tr.lang === L.toUpperCase()) ?? n.translations[0];
              return (
                <FadeUp key={n.id} delay={i * 0.08}>
                  <Link href={`/${lang}/news/${n.slug}`} className="news-full-card">
                    <div className="news-full-card__img-wrap">
                      {n.imageUrl ? (
                        <Image
                          src={n.imageUrl}
                          alt={trans?.title ?? n.slug}
                          width={400}
                          height={220}
                          className="news-full-card__img"
                          unoptimized
                          loading="lazy"
                        />
                      ) : (
                        <div className="news-full-card__img-placeholder" aria-hidden="true" />
                      )}
                    </div>
                    <div className="news-full-card__body">
                      <div className="news-full-card__top">
                        {n.publishedAt && (
                          <time dateTime={n.publishedAt} className="news-full-card__date">
                            {formatDay(n.publishedAt, lang)}
                          </time>
                        )}
                      </div>
                      <h3 className="news-full-card__title">{trans?.title ?? n.slug}</h3>
                    </div>
                  </Link>
                </FadeUp>
              );
            })}
          </div>
        </section>
      )}

      {/* ── Client Logos ── */}
      <FadeUp className="client-strip">
        <div className="client-marquee" aria-label="Client list">
          <div className="client-marquee__track">
            {Array.from({ length: 12 }, () => CLIENTS).flat().map((c, i) => (
              <span key={i} className="client-logo">
                <Image src={c.src} alt={c.name} sizes="160px" />
              </span>
            ))}
          </div>
        </div>
        <div className="client-marquee client-marquee--reverse" aria-hidden="true">
          <div className="client-marquee__track">
            {Array.from({ length: 12 }, () => [...CLIENTS].reverse())
              .flat()
              .map((c, i) => (
                <span key={i} className="client-logo">
                  <Image src={c.src} alt={c.name} sizes="160px" />
                </span>
              ))}
          </div>
        </div>
      </FadeUp>
    </>
  );
}
