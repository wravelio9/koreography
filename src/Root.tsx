import React from "react";
import { Composition } from "remotion";
import { Koreografi } from "./Koreografi";
import { PoseSheet } from "./PoseSheet";
import { TOTAL_FRAMES } from "./timing";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Koreografi" component={Koreografi} durationInFrames={TOTAL_FRAMES} fps={30} width={1920} height={1080} />
    {/* alat bantu: semua pose dalam satu gambar */}
    <Composition id="PoseSheet" component={PoseSheet} durationInFrames={1} fps={30} width={1920} height={1080} />
  </>
);
