import React, { useState, useRef, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";
import { cn } from "@/lib/utils";
import {
  Send,
  Loader2,
  MessageSquare,
  MoreHorizontal,
  Trash2,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/text-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/seperator";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/drop-down-menu";   // ← Changed here
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const avatarColors = [
  "from-violet-500 to-purple-500",
  "from-blue-500 to-cyan-500",
  "from-emerald-500 to-teal-500",
  "from-rose-500 to-pink-500",
  "from-amber-500 to-orange-500",
  "from-indigo-500 to-blue-500",
  "from-fuchsia-500 to-pink-500",
];

const getAvatarColor = (name) => {
  if (!name) return avatarColors[0];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return avatarColors[Math.abs(hash) % avatarColors.length];
};

const getInitials = (name) => {
  if (!name) return "CO";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
};

const formatTime = (dateStr) => {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
};

const OfficerNotes = ({ application, applicationId }) => {
  const appId = applicationId || application?.id;
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [noteText, setNoteText] = useState("");
  const [authorName] = useState("Current Officer");
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  const { data: notes = [], isLoading: notesLoading } = useQuery({
    queryKey: ["officer-notes", appId],
    queryFn: () => base44.entities.OfficerNote.filter({ application_id: appId }),
    enabled: !!appId,
    refetchInterval: 15000,
  });

  const sortedNotes = [...notes].sort(
    (a, b) => new Date(a.created_at || 0).getTime() - new Date(b.created_at || 0).getTime()
  );

  const createNoteMutation = useMutation({
    mutationFn: async (text) => {
      await base44.entities.OfficerNote.create({
        application_id: appId,
        content: text,
        author_name: authorName,
        created_at: new Date().toISOString(),
      });
      return text;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["officer-notes", appId] });
      setNoteText("");
    },
    onError: (error) => {
      toast({
        title: "Failed to Add Note",
        description: error.message || "Something went wrong.",
        variant: "destructive",
      });
    },
  });

  const deleteNoteMutation = useMutation({
    mutationFn: async (noteId) => {
      await base44.entities.OfficerNote.delete(noteId);
      return noteId;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["officer-notes", appId] });
    },
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [sortedNotes.length]);

  const handleSubmit = (e) => {
    e?.preventDefault();
    const trimmed = noteText.trim();
    if (!trimmed) return;
    createNoteMutation.mutate(trimmed);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const groupedNotes = sortedNotes.reduce((groups, note) => {
    const date = note.created_at
      ? new Date(note.created_at).toLocaleDateString("en-US", {
          month: "long",
          day: "numeric",
          year: "numeric",
        })
      : "Unknown Date";
    if (!groups[date]) groups[date] = [];
    groups[date].push(note);
    return groups;
  }, {});

  return (
    <div className="flex flex-col h-[700px] rounded-2xl border border-slate-200/60 bg-gradient-to-b from-slate-50/80 via-white to-white overflow-hidden shadow-sm">
      <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-white/80 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-500 flex items-center justify-center shadow-md shadow-violet-200/50">
            <MessageSquare className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-800">Officer Notes</h3>
            <p className="text-xs text-slate-400">
              {notes.length} note{notes.length !== 1 ? "s" : ""} · Internal communication
            </p>
          </div>
        </div>
        <Badge variant="secondary" className="bg-violet-50 text-violet-600 border-0 font-medium text-xs">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1.5 animate-pulse" />
          Live
        </Badge>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-6 scroll-smooth">
        {notesLoading ? (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="w-8 h-8 text-violet-400 animate-spin" />
          </div>
        ) : sortedNotes.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-violet-100 to-purple-100 flex items-center justify-center mb-5">
              <MessageSquare className="w-9 h-9 text-violet-400" />
            </div>
            <h4 className="text-base font-semibold text-slate-500">No notes yet</h4>
            <p className="text-sm text-slate-300 mt-1">Start the conversation below</p>
          </div>
        ) : (
          Object.entries(groupedNotes).map(([date, dateNotes]) => (
            <div key={date}>
              <div className="flex items-center gap-3 my-4">
                <Separator orientation="horizontal" className="flex-1" />
                <span className="text-[11px] font-medium text-slate-300 px-3 py-1 rounded-full bg-slate-50 border border-slate-100">
                  {date}
                </span>
                <Separator className="flex-1" />
              </div>

              <div className="space-y-3">
                {dateNotes.map((note, index) => {
                  const color = getAvatarColor(note.author_name);
                  const initials = getInitials(note.author_name);
                  const isCurrentUser = note.author_name === authorName;

                  return (
                    <div key={note.id || index} className="group flex gap-3">
                      <Avatar className="w-9 h-9 flex-shrink-0 shadow-sm">
                        <AvatarFallback className={cn("bg-gradient-to-br text-white text-xs font-bold", color)}>{initials}</AvatarFallback>
                      </Avatar>

                      <div className={cn("flex-1", isCurrentUser && "flex flex-col items-end")}>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-semibold text-slate-600">
                            {note.author_name || "Officer"}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {formatTime(note.created_at)}
                          </span>
                        </div>

                        <div
                          className={cn(
                            "relative rounded-2xl px-4 py-3 text-sm leading-relaxed max-w-[75%]",
                            isCurrentUser
                              ? "bg-gradient-to-br from-violet-500 to-purple-600 text-white rounded-tr-md"
                              : "bg-white text-slate-700 border border-slate-100 rounded-tl-md"
                          )}
                        >
                          {note.content}

                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="absolute top-2 right-2 w-6 h-6 opacity-0 group-hover:opacity-100 hover:bg-black/10 text-white/70"
                              >
                                <MoreHorizontal className="w-3.5 h-3.5" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="rounded-xl">
                              <DropdownMenuItem className="text-red-500 focus:text-red-600 rounded-lg cursor-pointer" onClick={() => deleteNoteMutation.mutate(note.id)}>
                                <Trash2 className="w-4 h-4 mr-2" /> Delete Note
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 border-t border-slate-100 bg-white/90 backdrop-blur-sm">
        <form onSubmit={handleSubmit} className="flex items-end gap-3">
          <Textarea
            ref={textareaRef}
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type your assessment note... (Enter to send)"
            className="min-h-[52px] max-h-[140px] resize-none rounded-2xl border-2 border-slate-200 bg-slate-50/50 px-4 py-3 focus:border-violet-300 focus:ring-4 focus:ring-violet-100"
            rows={1}
          />
          <Button
            type="submit"
            disabled={!noteText.trim() || createNoteMutation.isPending}
            size="icon"
            className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 hover:scale-105 transition-all shadow-lg"
          >
            {createNoteMutation.isPending ? <Loader2 className="animate-spin" /> : <Send className="w-5 h-5" />}
          </Button>
        </form>
      </div>
    </div>
  );
};

export default OfficerNotes;