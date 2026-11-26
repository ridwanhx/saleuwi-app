import type { Metadata } from "next";
import { RegionListView } from "./_components/list/region-list-view";

export const metadata: Metadata = {
  title: "Manajemen Wilayah",
};

export default function RegionListPage() {
  return <RegionListView />;
}
