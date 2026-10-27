import type { Dictionary } from "../dictionary";

export const share: Dictionary["share"] = {
  home: "MyDemos, home page",
  metaDescription: "Demo shared on MyDemos",
  summary: {
    track: "A {duration} demo, shared via MyDemos.",
    trackBare: "Demo shared via MyDemos.",
    project: "Project with {count}, {total} in total, shared via MyDemos.",
    projectBare: "Project with {count}, shared via MyDemos.",
  },
  tracks: { one: "1 track", other: "{n} tracks" },
  playAll: "Play all",
  list: "Tracks",
  play: "Play {title}",
  download: "Download",
  emptyProject: "No tracks ready yet.",
  pitch: "Store and share your own demos.",
  meet: "Discover MyDemos",
  linkUnavailable: "This link is no longer available",
  removed: "The person who shared it turned off this link or deleted the demo.",
};
