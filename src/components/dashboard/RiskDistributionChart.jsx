import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";

const COLORS = [
  "hsl(160, 60%, 40%)",
  "hsl(40, 70%, 50%)",
  "hsl(0, 72%, 51%)",
  "hsl(220, 14%, 75%)",
];

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white shadow-xl rounded-xl px-4 py-2.5 border text-sm">
        <p className="font-semibold">{payload[0].name}</p>
        <p className="text-muted-foreground">{payload[0].value} application{payload[0].value !== 1 ? 's' : ''}</p>
      </div>
    );
  }
  return null;
};

export default function RiskDistributionChart({ applications = [] }) {
  const data = [
    { name: "Low Risk (0-30)", value: applications.filter(a => a.risk_score != null && a.risk_score <= 30).length },
    { name: "Medium Risk (31-60)", value: applications.filter(a => a.risk_score != null && a.risk_score > 30 && a.risk_score <= 60).length },
    { name: "High Risk (61-100)", value: applications.filter(a => a.risk_score != null && a.risk_score > 60).length },
    { name: "Not Assessed", value: applications.filter(a => a.risk_score == null).length },
  ].filter(d => d.value > 0);

  if (data.length === 0) {
    return (
      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base font-semibold">Risk Distribution</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-48 text-muted-foreground text-sm">
          No data available
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-0 shadow-sm">
      <CardHeader>
        <CardTitle className="text-base font-semibold">Risk Distribution</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={240}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={85}
              paddingAngle={4}
              dataKey="value"
              strokeWidth={0}
            >
              {data.map((_, index) => (
                <Cell key={index} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend iconSize={10} iconType="circle" wrapperStyle={{ fontSize: "12px", paddingTop: "12px" }} />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}