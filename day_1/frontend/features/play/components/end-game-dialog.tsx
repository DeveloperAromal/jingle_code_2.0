import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";

type EndGameDialogProps = {
  onClose: () => void;
  onConfirm: () => void;
};

export function EndGameDialog({ onClose, onConfirm }: EndGameDialogProps) {
  return (
    <Dialog title="End this game?" onClose={onClose}>
      <p className="text-sm text-muted-foreground">
        Players see the final scores, and the code stops working. You can&apos;t
        reopen the game.
      </p>
      <div className="grid grid-cols-2 gap-2">
        <Button variant="outline" onClick={onClose}>
          Keep playing
        </Button>
        <Button variant="danger" onClick={onConfirm}>
          End game
        </Button>
      </div>
    </Dialog>
  );
}
