import { Bookmark, BookmarkCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toggleSavedAction } from "../actions";

export function SaveButton({ kind, id, returnPath, saved }: { kind: "listing" | "request"; id: string; returnPath: string; saved: boolean }) {
  return <form action={toggleSavedAction.bind(null, kind, id, returnPath)}>
    <Button type="submit" variant="outline" className="w-full">{saved ? <BookmarkCheck className="size-4" /> : <Bookmark className="size-4" />}{saved ? "إزالة من المحفوظات" : "حفظ"}</Button>
  </form>;
}
