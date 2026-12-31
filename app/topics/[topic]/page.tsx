import { permanentRedirect } from "next/navigation";
import { topicHref } from "@/lib/topics";

// The Topics section was removed. Old topic links go to the matching blog topic page (normally handled in middleware.ts).
export default function Topic({ params }: { params: { topic: string } }) {
  permanentRedirect(topicHref(params.topic));
}
