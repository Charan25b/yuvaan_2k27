import { ComicVault } from "@/components/events";
import { EVENTS_DATA } from "@/lib/data/festivalData";

export default function EventsPage() {
  return <ComicVault events={EVENTS_DATA} />;
}
