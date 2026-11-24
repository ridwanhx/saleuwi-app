import type { Metadata } from "next";
import { UserListView } from "./_components/list/user-list-view";

export const metadata: Metadata = {
  title: "Users",
};

export default function UserListPage() {
  return <UserListView />;
}
