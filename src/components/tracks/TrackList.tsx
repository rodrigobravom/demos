"use client";

import { useState } from "react";
import { api, errorMessage } from "@/lib/client/api";
import type { ProjectDTO, TrackDTO } from "@/lib/types";
import { useT } from "../i18n/LocaleProvider";
import { useToast } from "../ui/Toast";
import { TrackMenu } from "./TrackMenu";
import { TrackRow } from "./TrackRow";

type TrackListProps = {
  tracks: TrackDTO[];
  projects: ProjectDTO[];
  progress: Record<string, number>;
  emptyText: string;
  showProject?: boolean;
  numbered?: boolean;
  onChange: () => void;
  onRetryUpload: (trackId: string, file: File) => void;
  onReorder?: (trackIds: string[]) => void;
  onPlay?: (index: number) => void;
  currentTrackId?: string | null;
  onShare?: (track: TrackDTO) => void;
};

export function TrackList(props: TrackListProps) {
  const { tracks, projects, progress, emptyText, showProject, onChange, onRetryUpload, onReorder } = props;
  const toast = useToast();
  const t = useT();
  const [menuFor, setMenuFor] = useState<TrackDTO | null>(null);
  const projectsById = new Map(projects.map((p) => [p.id, p]));

  if (tracks.length === 0) {
    return <p className="rounded-[var(--radius-card)] bg-surface px-4 py-10 text-center text-sm text-muted">{emptyText}</p>;
  }
  const List = props.numbered ? "ol" : "ul";

  function move(index: number, delta: number) {
    const ids = tracks.map((t) => t.id);
    [ids[index], ids[index + delta]] = [ids[index + delta], ids[index]];
    onReorder?.(ids);
  }

  async function retryProcessing(trackId: string) {
    try {
      await api(`/api/tracks/${trackId}/retry`, { method: "POST" });
      onChange();
    } catch (error) {
      toast(errorMessage(error, t));
    }
  }

  return (
    <>
      <List className="overflow-hidden rounded-[var(--radius-card)] bg-surface">
        {tracks.map((track, index) => (
          <TrackRow
            key={track.id}
            track={track}
            number={props.numbered ? index + 1 : undefined}
            projectName={showProject && track.projectId ? projectsById.get(track.projectId)?.name : undefined}
            projectCoverSeed={track.projectId ? projectsById.get(track.projectId)?.coverSeed : undefined}
            progress={progress[track.id]}
            onMenu={() => setMenuFor(track)}
            onRetryUpload={(file) => onRetryUpload(track.id, file)}
            onRetryProcessing={() => retryProcessing(track.id)}
            onPlay={props.onPlay && track.status !== "uploading" && track.failureReason !== "invalid_audio" ? () => props.onPlay!(index) : undefined}
            isCurrent={props.currentTrackId === track.id}
            reorder={
              onReorder && {
                onUp: index > 0 ? () => move(index, -1) : undefined,
                onDown: index < tracks.length - 1 ? () => move(index, 1) : undefined,
              }
            }
          />
        ))}
      </List>
      {menuFor && (
        <TrackMenu
          track={menuFor}
          projects={projects}
          onClose={() => setMenuFor(null)}
          onChange={onChange}
          onShare={
            props.onShare &&
            ((track) => {
              setMenuFor(null);
              props.onShare!(track);
            })
          }
        />
      )}
    </>
  );
}
