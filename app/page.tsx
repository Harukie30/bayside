import { redirect } from "next/navigation";

// Session routing for "/" is handled in middleware.
// This page is only a fallback if middleware is bypassed.
export default function HomePage() {
  redirect("/login");
}
