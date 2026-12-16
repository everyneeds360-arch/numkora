import { notFound } from "next/navigation";

/** Deeper paths (e.g. /lt/a/b) do not exist; render the localized 404 inside the layout. */
export default function DeepNotFound() {
  notFound();
}
