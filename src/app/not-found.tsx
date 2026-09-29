import Link from "next/link";

export default function NotFound() {
  return (
    <section>
      <h1 className="text-5xl font-black tracking-tight">Page not found.</h1>
      <Link className="button mt-8" href="/">
        Return home
      </Link>
    </section>
  );
}
