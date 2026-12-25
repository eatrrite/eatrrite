import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

type EditDeleteButtonsProps = { onEdit: () => void; onDelete: () => void };

// Edit and Delete at the bottom of a details card.
export function EditDeleteButtons({ onEdit, onDelete }: EditDeleteButtonsProps) {
  return (
    <div className="flex justify-end gap-2 border-t border-border pt-4">
      <Button type="button" variant="outline" className="w-fit gap-1.5" onClick={onEdit}>
        <Pencil className="size-3.5" />
        Edit
      </Button>
      <Button type="button" variant="destructive" className="w-fit gap-1.5" onClick={onDelete}>
        <Trash2 className="size-3.5" />
        Delete
      </Button>
    </div>
  );
}
