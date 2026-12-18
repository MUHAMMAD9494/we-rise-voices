import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { WeRiseVoicesLogo } from "@/components/BrandLogos";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-hero-mesh px-6 text-center text-white">
      <WeRiseVoicesLogo variant="dark" size="md" />
      <div className="mt-10 inline-flex items-center gap-2 rounded-full border border-sun-400/30 bg-sun-400/10 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-sun-300">
        <Compass className="h-4 w-4" />
        <span>404 · Page Not Found</span>
      </div>
      <h1 className="mt-5 font-display text-4xl font-extrabold sm:text-5xl">
        This page could not be found.
      </h1>
      <p className="mt-4 max-w-md text-sm text-cobalt-100/80">
        The link may have moved, or the profile you are looking for may not yet be publicly published.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full bg-sun-400 px-6 py-3 text-sm font-bold text-cobalt-950 hover:bg-sun-300 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Return Home</span>
        </Link>
        <Link
          href="/advocates"
          className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-6 py-3 text-sm font-bold text-white hover:bg-white/20 transition-colors"
        >
          <span>Meet Our Advocates</span>
        </Link>
      </div>
    </div>
  );
}
