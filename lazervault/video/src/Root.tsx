import React from "react";
import { Composition } from "remotion";
import { Main, DURATION } from "./Main";

export const RemotionRoot: React.FC = () => (
  <Composition id="Lazervault" component={Main} durationInFrames={DURATION} fps={30} width={1080} height={1920} />
);
