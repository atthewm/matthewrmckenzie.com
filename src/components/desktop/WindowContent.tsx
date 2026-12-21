"use client";

import React from "react";
import { findFSItem, type FSItem } from "@/data/fs";
import type { WindowState } from "@/hooks/useDesktopStore";
import BoardView from "@/components/board/BoardView";
import AboutApp from "@/components/apps/AboutApp";
import ProjectsApp from "@/components/apps/ProjectsApp";
import ContactApp from "@/components/apps/ContactApp";
import GalleryApp from "@/components/apps/GalleryApp";
import MarkdownViewer from "@/components/apps/MarkdownViewer";
import SettingsApp from "@/components/settings/SettingsApp";
import SoundCloudPlayer from "@/components/players/SoundCloudPlayer";
import YouTubeWinampPlayer from "@/components/players/YouTubeWinampPlayer";
import ZunePlayer from "@/components/players/ZunePlayer";
import AppleMusicFolder from "@/components/apps/AppleMusicFolder";
import ResumeApp from "@/components/apps/ResumeApp";
import RecipeViewer from "@/components/apps/RecipeViewer";
import InstagramApp from "@/components/apps/InstagramApp";
import BrowserApp from "@/components/apps/BrowserApp";
import WhoopDashboardApp from "@/components/apps/whoop/WhoopDashboardApp";
import WhoopSplitApp from "@/components/apps/whoop/WhoopSplitApp";
import GetWhoopApp from "@/components/apps/whoop/GetWhoopApp";
import StartHereApp from "@/components/apps/StartHereApp";
import TerminalApp from "@/components/apps/TerminalApp";
import StickiesApp from "@/components/apps/StickiesApp";
import GuestbookApp from "@/components/apps/GuestbookApp";
import LinktreeApp from "@/components/apps/LinktreeApp";
import ScheduleApp from "@/components/apps/ScheduleApp";
import PhotoBoothApp from "@/components/apps/PhotoBoothApp";
import IChatApp from "@/components/apps/IChatApp";
import ChessApp from "@/components/apps/ChessApp";
import MinesweeperApp from "@/components/apps/MinesweeperApp";
import UrlShortenerApp from "@/components/apps/UrlShortenerApp";
import GitHubApp from "@/components/apps/GitHubApp";
import WhatsNewApp from "@/components/apps/WhatsNewApp";
import NutritionApp from "@/components/apps/NutritionApp";
import MediaShelfApp from "@/components/apps/MediaShelfApp";
import TopFoodsApp from "@/components/apps/TopFoodsApp";
import RecipesApp from "@/components/apps/RecipesApp";
import LifeDashboardApp from "@/components/apps/life/LifeDashboardApp";
import BusinessCardApp from "@/components/apps/BusinessCardApp";
import { useState } from "react";
import { deferMedia, useWorkspaceOption } from "./workspaceOptions";
import dynamic from "next/dynamic";
import HobbiesApp from "@/components/apps/HobbiesApp";

interface WindowContentProps {
  windowState: WindowState;
  contentMap: Record<string, string>;
}

const appComponents: Record<string, React.ComponentType<{ contentHtml?: string; fsItem?: FSItem }>> = {
  TimeMachineApp: dynamic(() => import("@/components/apps/TimeMachineApp")),
  AboutApp,
  ProjectsApp,
  ContactApp,
  GalleryApp,
  SettingsApp,
  SoundCloudPlayer,
  YouTubeWinampPlayer,
  ZunePlayer,
  AppleMusicFolder,
  ResumeApp,
  RecipeViewer,
  InstagramApp,
  BrowserApp,
  WhoopDashboardApp,
  WhoopSplitApp,
  GetWhoopApp,
  StartHereApp,
  TerminalApp,
  StickiesApp,
  GuestbookApp,
  LinktreeApp,
  ScheduleApp,
  PhotoBoothApp,
  IChatApp,
  ChessApp,
  MinesweeperApp,
  UrlShortenerApp,
  GitHubApp,
  WhatsNewApp,
  NutritionApp,
  MediaShelfApp,
  TopFoodsApp,
  RecipesApp,
  LifeDashboardApp,
  BusinessCardApp,
  HobbiesApp,
  BakePlannerApp: dynamic(() => import("@/components/apps/RecipeToolApps").then((module) => module.BakePlannerApp)),
  BrownieComparisonApp: dynamic(() => import("@/components/apps/RecipeToolApps").then((module) => module.BrownieComparisonApp)),
  KitchenTimersApp: dynamic(() => import("@/components/apps/KitchenTimersApp")),
  MixCDApp: dynamic(() => import("@/components/apps/collection/MixCDApp")),
  StartupArchiveApp: dynamic(() => import("@/components/apps/collection/StartupArchiveApp")),
  SavedDesksApp: dynamic(() => import("@/components/apps/SavedDesksApp")),
  DailyMinesweeperApp: dynamic(() => import("@/components/apps/DailyMinesweeperApp")),
  TrashApp: dynamic(() => import("@/components/apps/trash/TrashApp")),
};

export default function WindowContent({ windowState, contentMap }: WindowContentProps) {
  const fsItem = findFSItem(windowState.fsItemId);
  const lowData = useWorkspaceOption("low-data");
  const [loaded, setLoaded] = useState<string>();
  if (!fsItem) {
    return <div className="p-5 text-sm text-desktop-text-secondary">Item not found.</div>;
  }
  if (fsItem.type === "folder") {
    return <BoardView item={fsItem} contentMap={contentMap} windowId={windowState.id} />;
  }
  if (fsItem.type === "app" && fsItem.appComponent) {
    if (lowData && deferMedia(fsItem.appComponent) && loaded !== fsItem.id) {
      return <section className="p-5 text-sm text-desktop-text">
        <h2 className="font-semibold text-base">Low Data Mode</h2>
        <p className="my-3">Media is paused until you choose to load it.</p>
        <button className="min-h-11 rounded border border-desktop-border px-3" onClick={()=>setLoaded(fsItem.id)}>Load {fsItem.name}</button>
      </section>;
    }
    const Component = appComponents[fsItem.appComponent];
    if (Component) {
      return <Component contentHtml={contentMap[fsItem.id]} fsItem={fsItem} />;
    }
  }
  if (fsItem.type === "document") {
    const html = contentMap[fsItem.id];
    if (html) {
      return <MarkdownViewer html={html} title={fsItem.name} />;
    }
    return (
      <div className="p-5 text-sm text-desktop-text-secondary">
        No content found for &ldquo;{fsItem.name}&rdquo;.
      </div>
    );
  }
  return <div className="p-5 text-sm text-desktop-text-secondary">Unknown item type.</div>;
}
