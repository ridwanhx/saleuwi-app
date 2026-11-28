import type { Metadata } from "next";
import { KkListView } from "./_components/list/kk-list-view";

export const metadata: Metadata = {
  title: "Kartu Keluarga",
};

export default function KartuKeluargaListPage() {
  return <KkListView />;
}
