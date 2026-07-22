import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import { Camera, Calendar, MapPin } from "lucide-react";

function PageHeader({
  eyebrow,
  title,
  sub,
}: {
  eyebrow: string;
  title: React.ReactNode;
  sub: string;
}) {
  return (
    <section className="pt-24 pb-12 text-center">
      <span className="text-xs uppercase tracking-[0.3em] text-primary">
        {eyebrow}
      </span>
      <h1 className="mt-3 text-4xl md:text-5xl font-bold">{title}</h1>
      <p className="mt-4 max-w-2xl mx-auto text-muted-foreground">{sub}</p>
    </section>
  );
}

export const Route = createFileRoute("/gallery")({
  head: () => ({
    meta: [
      { title: "Gallery — TradeOnn Events, Workshops & Community" },
      {
        name: "description",
        content:
          "Moments from TradeOnn — investor meets, training workshops, the trading floor, awards nights and our team in action.",
      },
      { property: "og:title", content: "Gallery — TradeOnn" },
      {
        property: "og:description",
        content: "A look inside the TradeOnn culture and community.",
      },
    ],
  }),
  component: Gallery,
});

const items = [
  {
    src: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=900",
    t: "Trading Floor",
    c: "Mumbai · 2026",
  },
  {
    src: "https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?w=900",
    t: "Market Insights",
    c: "Pre-market huddle",
  },
  {
    src: "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=900",
    t: "Investor Meet",
    c: "Pune · Mar 2026",
  },
  {
    src: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=900",
    t: "Strategy Session",
    c: "Research desk",
  },
  {
    src: "https://images.unsplash.com/photo-1518186285589-2f7649de83e0?w=900",
    t: "Client Workshop",
    c: "F&O Masterclass",
  },
  {
    src: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=900",
    t: "Team Celebration",
    c: "Annual Day 2025",
  },
  {
    src: "https://images.unsplash.com/photo-1620266757065-5814239881fd?w=900",
    t: "Live Analysis",
    c: "Budget Day coverage",
  },
  {
    src: "https://images.unsplash.com/photo-1591696205602-2f950c417cb9?w=900",
    t: "Awards Night",
    c: "Best Broker · 2025",
  },
  {
    src: "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=900",
    t: "Partner Summit",
    c: "150+ sub-brokers",
  },
];

const events = [
  {
    d: "12 Jan 2026",
    t: "Budget Day Live",
    v: "Mumbai HQ + Online",
    desc: "Sector-wise reaction and trade ideas streamed live as the Finance Bill is read.",
  },
  {
    d: "22 Feb 2026",
    t: "F&O Masterclass",
    v: "Bengaluru",
    desc: "A full-day workshop on derivative strategies, hedging and risk-defined trades.",
  },
  {
    d: "18 Mar 2026",
    t: "Wealth Builders' Meet",
    v: "Delhi",
    desc: "An invite-only evening for Wealth Plus clients with our research head and CIO.",
  },
  {
    d: "05 Apr 2026",
    t: "TradeOnn Academy Launch",
    v: "Online",
    desc: "Free 90-day curriculum that takes new traders from zero to confident participation.",
  },
];

function Gallery() {
  return (
    <SiteLayout>
      <PageHeader
        eyebrow="Gallery"
        title={
          <>
            Inside <span className="text-gradient-gold">TradeOnn</span>
          </>
        }
        sub="A glimpse into our culture, our community, and the moments that define a fast-growing broker agency built around its clients."
      />

      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-16">
        <div className="flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-primary">
          <Camera className="h-4 w-4" /> Highlights
        </div>
        <h2 className="mt-3 text-3xl md:text-4xl font-bold">
          Moments worth saving
        </h2>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((it, i) => (
            <div
              key={it.t}
              className={`group relative overflow-hidden rounded-2xl glass-card ${i % 5 === 0 ? "sm:row-span-2 sm:aspect-auto" : ""}`}
            >
              <img
                src={it.src}
                alt={it.t}
                loading="lazy"
                className="h-72 w-full object-cover transition duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent" />
              <div className="absolute bottom-4 left-5 right-5">
                <span className="text-xs uppercase tracking-widest text-primary">
                  TradeOnn
                </span>
                <h3 className="text-lg font-semibold">{it.t}</h3>
                <p className="text-xs text-muted-foreground">{it.c}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Upcoming events */}
      <section className="border-t border-border/50 bg-card/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-20">
          <div className="text-center max-w-2xl mx-auto">
            <Calendar className="mx-auto h-8 w-8 text-primary" />
            <h2 className="mt-3 text-3xl md:text-4xl font-bold">
              Upcoming events & meets
            </h2>
            <p className="mt-3 text-muted-foreground">
              Workshops, live coverage and meets where the TradeOnn community
              comes together to learn, network and trade smarter.
            </p>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {events.map((e) => (
              <div key={e.t} className="glass-card rounded-2xl p-8">
                <div className="flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.3em] text-primary">
                  <span>{e.d}</span>
                  <span className="h-1 w-1 rounded-full bg-primary" />
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" /> {e.v}
                  </span>
                </div>
                <h3 className="mt-3 text-xl font-semibold">{e.t}</h3>
                <p className="mt-2 text-muted-foreground">{e.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
