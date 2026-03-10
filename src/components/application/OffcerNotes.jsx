import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MessageSquare, Plus, X, Loader2, MapPin, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";

const NOTE_TYPES = ["Site Visit", "Management Interview", "Market Check", "Reference Check", "Stock Audit", "General Observation", "Risk Flag"];

const impactConfig = {
  Positive: "bg-emerald-100 text-emerald-700",
  Neutral: "bg-muted text-muted-foreground",
  Negative: "bg-amber-100 text-amber-700",
  Critical: "bg-red-100 text-red-700",
};

export default function OfficerNotes({ applicationId }) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    note_type: "", title: "", content: "", risk_impact: "", visit_date: "", location: "",
  });
  const queryClient = useQueryClient();

  const { data: notes = [] } = useQuery({
    queryKey: ["notes", applicationId],
    queryFn: () => base44.entities.OfficerNote.filter({ application_id: applicationId }),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.OfficerNote.create({ ...data, application_id: applicationId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notes", applicationId] });
      setShowForm(false);
      setForm({ note_type: "", title: "", content: "", risk_impact: "", visit_date: "", location: "" });
    },
  });

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <MessageSquare className="w-5 h-5" /> Officer Notes ({notes.length})
        </CardTitle>
        <Button size="sm" variant="outline" onClick={() => setShowForm(!showForm)}>
          {showForm ? <X className="w-4 h-4 mr-1" /> : <Plus className="w-4 h-4 mr-1" />}
          {showForm ? "Cancel" : "Add Note"}
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {showForm && (
          <div className="p-4 border-2 border-dashed rounded-xl bg-muted/30 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">Note Type *</Label>
                <Select value={form.note_type} onValueChange={(v) => setForm({ ...form, note_type: v })}>
                  <SelectTrigger className="mt-1"><SelectValue placeholder="Select type" /></SelectTrigger>
                  <SelectContent>
                    {NOTE_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">Risk Impact</Label>
                <Select value={form.risk_impact} onValueChange={(v) => setForm({ ...form, risk_impact: v })}>
                  <SelectTrigger className="mt-1"><SelectValue placeholder="Select impact" /></SelectTrigger>
                  <SelectContent>
                    {["Positive", "Neutral", "Negative", "Critical"].map((i) => <SelectItem key={i} value={i}>{i}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label className="text-xs">Title *</Label>
              <Input className="mt-1" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Factory operating at 40% capacity" />
            </div>
            <div>
              <Label className="text-xs">Detailed Observation *</Label>
              <Textarea className="mt-1" rows={3} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} placeholder="Detailed observations from visit/interview..." />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">Date of Visit</Label>
                <Input className="mt-1" type="date" value={form.visit_date} onChange={(e) => setForm({ ...form, visit_date: e.target.value })} />
              </div>
              <div>
                <Label className="text-xs">Location</Label>
                <Input className="mt-1" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Factory/Office location" />
              </div>
            </div>
            <Button
              className="w-full"
              disabled={!form.note_type || !form.title || !form.content || createMutation.isPending}
              onClick={() => createMutation.mutate(form)}
            >
              {createMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Save Note
            </Button>
          </div>
        )}

        <div className="space-y-3">
          {notes.map((note) => (
            <div key={note.id} className="p-4 rounded-lg border">
              <div className="flex items-start justify-between gap-2 flex-wrap">
                <div>
                  <h4 className="text-sm font-semibold">{note.title}</h4>
                  <div className="flex gap-1.5 mt-1">
                    <Badge variant="outline" className="text-xs">{note.note_type}</Badge>
                    {note.risk_impact && <Badge className={cn("text-xs", impactConfig[note.risk_impact])}>{note.risk_impact}</Badge>}
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">{format(new Date(note.created_date), "MMM d, yyyy")}</p>
              </div>
              <p className="text-sm text-muted-foreground mt-2">{note.content}</p>
              {(note.location || note.visit_date) && (
                <div className="flex gap-3 mt-2 text-xs text-muted-foreground">
                  {note.location && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{note.location}</span>}
                  {note.visit_date && <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{format(new Date(note.visit_date), "MMM d, yyyy")}</span>}
                </div>
              )}
            </div>
          ))}
          {notes.length === 0 && !showForm && (
            <p className="text-sm text-muted-foreground text-center py-6">
              No officer notes yet. Add site visit observations, management interview insights, or risk flags.
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}