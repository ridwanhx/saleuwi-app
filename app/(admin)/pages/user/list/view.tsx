"use client"

import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui";
import { AdvancedTable } from "@/components/ui/advanced-table";
import { useEffect, useState } from "react";

type User = {
  id: number;
  email: string;
  name: string | null;
};

export function UsersTable() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchUsers() {
      try {
        const res = await fetch("/api/users");
        const result = await res.json();

        if (result.status) {
          setUsers(result.data);
        }
      } catch (error) {
        console.error("Gagal fetch users: ", error);
      } finally {
        setLoading(false);
      }
    }

    fetchUsers();
  }, []);

  if (loading) {
    return (
      <div className="border rounded-lg p-8 text-center text-sm text-gray-500">
        Loading users...
      </div>
    );
  }
  return (
    <AdvancedTable<User>
      title="Users"
      description="Search, sort and select rows to explore table features."
      columns={[
        { key: "id", header: "User ID", sortable: true },
        { key: "name", header: "Name", sortable: true },
        { key: "email", header: "Email", sortable: true },
      ]}
      data={users}
      pageSize={5}
      searchable
      selectable
      showPagination
      searchPlaceholder="Search users..."
    />
  );
}

export default function AdvancedTablesPage() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <PageHeader
          title="Advanced Tables"
          description="Tables with sorting, filtering, selection and pagination."
        />
        
        <Button variant={"success"}>
          Create User
        </Button>
      </div>

      <UsersTable />
    </div>
  );
}
