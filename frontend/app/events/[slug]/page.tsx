import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/Container";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import Image from "next/image";
import { eventArt } from "@/lib/data/eventArt";
import { EVENTS_DATA, FESTIVAL_CAMPUS, FESTIVAL_DATES } from "@/lib/data/festivalData";

export async function generateStaticParams() {
  return EVENTS_DATA.map((event) => ({
    slug: event.slug,
  }));
}

interface EventDetailPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default async function EventDetailPage({ params }: EventDetailPageProps) {
  const { slug } = await params;
  const event = EVENTS_DATA.find((e) => e.slug === slug);

  if (!event) {
    notFound();
  }

  return (
    <div className="py-8 sm:py-14">
      <Container>
        <div className="flex flex-col gap-8 max-w-5xl mx-auto">
          {/* Breadcrumbs */}
          <nav className="flex items-center gap-2 text-xs font-bold text-[var(--color-text-muted)]">
            <Link href="/" className="hover:text-[var(--color-ember)] transition-colors">
              Home
            </Link>
            <span>/</span>
            <Link href="/events" className="hover:text-[var(--color-ember)] transition-colors">
              Events
            </Link>
            <span>/</span>
            <span className="text-[var(--color-text-dark)] font-black truncate max-w-xs sm:max-w-md">
              {event.title}
            </span>
          </nav>

          <div className="p-2 rounded-2xl bg-white border-2 border-[var(--color-border-dark)] comic-shadow">
            <Image src={eventArt(event.slug).artwork} alt="" width={1080} height={608}
              unoptimized preload className="w-full rounded-xl object-cover aspect-video" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            <div className="lg:col-span-2 space-y-4">
              <Badge variant="primary">{event.category}</Badge>
              <h1 className="text-3xl sm:text-5xl font-black leading-tight">{event.title}</h1>
              <p className="text-base sm:text-lg">{event.shortDescription}</p>
              {event.rules?.length ? (
                <>
                  <h2 className="text-2xl font-bold">Event rules</h2>
                  <ol className="list-decimal pl-5">
                    {event.rules.map((rule) => <li key={rule}>{rule}</li>)}
                  </ol>
                </>
              ) : (
                <p className="font-medium">Event timings, rules and registration details are yet to be announced.</p>
              )}
            </div>
            <aside className="flex flex-col gap-4 rounded-xl border-2 border-black bg-white p-5 comic-shadow">
              <h2 className="text-2xl font-bold">Yuvaan 2027</h2>
              <p>{FESTIVAL_DATES}<br />{FESTIVAL_CAMPUS}</p>
              {event.day && <p>{event.day} {event.time}</p>}
              {event.venue && <p>Venue · {event.venue}</p>}
              {event.teamSize && <p>Team size · {event.teamSize}</p>}
              {event.registrationStatus && <p>Registration · {event.registrationStatus}</p>}
              <Button href="/contact" variant="primary">Contact the team →</Button>
              <Button href="/events" variant="outline">← All Events</Button>
            </aside>
          </div>
        </div>
      </Container>
    </div>
  );
}
