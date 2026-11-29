import type { Metadata } from "next";
import { ResidentListView } from "./_components/list/resident-list-view";

export const metadata: Metadata = {
  title: "Warga",
};

export default function ResidentListPage() {
  return <ResidentListView />;
}
