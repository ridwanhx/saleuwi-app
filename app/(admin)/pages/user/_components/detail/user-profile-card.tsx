import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { UserDetailView } from "../../_utils/user-detail-mapper";
import { getStatusBadgeVariant } from "../../_utils/user-formatters";
import { InfoRow } from "./info-row";

const MONO = "break-all font-mono text-xs";

export function UserProfileCard({ detail }: { detail: UserDetailView }) {
  return (
    <Card className="h-fit lg:col-span-1">
      <CardContent className="p-4 sm:p-6">
        <div className="flex flex-col items-center text-center">
          <Avatar
            name={detail.fullName}
            size="lg"
            className="mx-auto shrink-0"
          />
          <h2 className="mt-3 w-full truncate text-base font-semibold sm:text-lg">
            {detail.fullName}
          </h2>
          <p className="mt-0.5 w-full break-all text-xs text-muted-foreground sm:text-sm">
            {detail.email}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
            {detail.phone}
          </p>
          <Badge
            variant={getStatusBadgeVariant(detail.accountStatus)}
            className="mt-2.5"
          >
            {detail.accountStatus}
          </Badge>
        </div>

        <div className="mt-5 space-y-2.5 border-t border-border pt-4 text-xs sm:text-sm">
          <InfoRow label="User ID" value={detail.id} valueClassName={MONO} />
          <InfoRow label="NIK" value={detail.nik} valueClassName={MONO} />
          <InfoRow label="No. KK" value={detail.noKk} valueClassName={MONO} />
          <InfoRow
            label="Wilayah"
            value={detail.wilayah}
            valueClassName="font-medium"
          />
          <InfoRow label="Terdaftar sejak" value={detail.memberSince} />
          <InfoRow label="Login terakhir" value={detail.lastLogin} />
        </div>
      </CardContent>
    </Card>
  );
}
