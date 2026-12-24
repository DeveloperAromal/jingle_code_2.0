import { useContext } from "react";
import { TreeContext } from "../provider/tree-context";

export function useTree() {
  const value = useContext(TreeContext);
  if (!value) throw new Error("useTree must be used inside TreeProvider");
  return value;
}
