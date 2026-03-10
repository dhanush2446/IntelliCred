import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";

const COLORS = [
  "hsl(160, 60%, 40%)",
  "hsl(40, 70%, 50%)",
  "hsl(0, 72%, 51%)",
  "hsl(220, 14%, 75%)",
];

export default function RiskDistributionChart({ applications }) {
  const data = [
    { name: "Low Risk (0-30)", value: applications.filter(a => a.risk_score != null && a.risk_score <= 30).length },
    { name: "Medium Risk (31-60)", value: applications.filter(a => a.risk_score != null && a.risk_score > 30 && a.risk_score <= 60).length },
    { name: "High Risk (61-100)", value: applications.filter(a => a.risk_score != null && a.risk_score > 60).length },
    { name: "Not Assessed", value: applications.filter(a => a.risk_score == null).length },
  ].filter(d => d.value > 0);

  if (data.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">Risk Distribution</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-48 text-muted-foreground text-sm">
          No data yet
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base font-semibold">Risk Distribution</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie data={data} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={4} dataKey="value">
              {data.map((_, index) => (
                <Cell key={index} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend iconSize={10} wrapperStyle={{ fontSize: "12px" }} />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}