import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { InfoRow } from "./info-row";

export function ResidentInfoCard({ rows }: { rows: [string, string][] }) {
  return (
    <Card className="min-w-0">
      <CardHeader className="px-4 py-4 sm:px-6">
        <CardTitle className="text-base sm:text-lg">Data Pribadi</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2.5 px-4 pb-5 text-xs sm:px-6 sm:text-sm">
        {rows.map(([label, value]) => (
          <InfoRow key={label} label={label} value={value} valueClassName="font-medium" />
        ))}
      </CardContent>
    </Card>
  );
}
