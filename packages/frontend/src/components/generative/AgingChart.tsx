import { makeAssistantToolUI } from "@assistant-ui/react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { fmtMoney } from "@/lib/utils";
import { parseResult } from "./helpers";
import { Loading, Empty } from "./BalanceCard";

interface Bucket {
  bucket: string;
  cantidad: number;
  total: string;
}

const LABELS: Record<string, string> = {
  por_vencer: "Por vencer",
  "1-30": "1-30 días",
  "31-60": "31-60 días",
  "61-90": "61-90 días",
  "90+": "+90 días",
};

/** tool: aging_deuda */
export const AgingChartUI = makeAssistantToolUI<Record<string, unknown>, string>({
  toolName: "aging_deuda",
  render: ({ result, status }) => {
    if (status.type === "running") return <Loading label="Calculando aging…" />;
    const data = parseResult<{ buckets: Bucket[] }>(result);
    if (!data?.buckets?.length) return <Empty label="Sin deuda para mostrar." />;
    const chartData = data.buckets.map((b) => ({
      name: LABELS[b.bucket] ?? b.bucket,
      total: Number(b.total),
      cantidad: b.cantidad,
    }));
    return (
      <Card className="my-2">
        <CardHeader>
          <CardTitle className="text-sm">Antigüedad de deuda (aging)</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" fontSize={11} />
              <YAxis fontSize={11} tickFormatter={(v) => `${v / 1000}k`} />
              <Tooltip formatter={(v: number) => fmtMoney(v)} />
              <Bar dataKey="total" fill="hsl(222.2 47.4% 11.2%)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    );
  },
});
