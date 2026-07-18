import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Bookmarks",
  description: "Your saved posts",
};

export default function BookmarksPage() {
  return (
    <div className="p-6">
      <h1 className="text-xl font-semibold">Bookmarks</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Your saved posts will appear here.
      </p>
    </div>
  );
}
