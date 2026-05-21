import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-12 text-center">
      <h1 className="text-2xl font-bold">Food not found</h1>
      <Link href="/search" className="mt-4 inline-block text-accent hover:underline">
        Search foods
      </Link>
    </div>
  );
}
