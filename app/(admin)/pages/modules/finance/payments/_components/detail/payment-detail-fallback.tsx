import { Card, CardContent } from "@/components/ui/card";

const skeleton = "animate-pulse rounded bg-muted";

export function PaymentDetailFallback() {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <Card className="lg:col-span-1">
        <CardContent className="space-y-4 p-5 sm:p-6">
          <div className={`mx-auto h-16 w-16 rounded-full ${skeleton}`} />
          <div className={`mx-auto h-5 w-40 ${skeleton}`} />
          <div className={`mx-auto h-4 w-48 ${skeleton}`} />
          <div className="space-y-2.5 border-t border-border pt-4">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="flex justify-between gap-4">
                <span className={`h-4 w-24 ${skeleton}`} />
                <span className={`h-4 w-32 ${skeleton}`} />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
      <div className="space-y-6 lg:col-span-2">
        <div className="grid gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="h-28 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
        <div className="h-56 animate-pulse rounded-xl bg-muted" />
        <div className="h-56 animate-pulse rounded-xl bg-muted" />
      </div>
    </div>
  );
}
