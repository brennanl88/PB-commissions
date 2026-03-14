import React from "react";
import { Composition } from "remotion";
import { Intro } from "./Intro";
import { Outro } from "./Outro";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="PBPIntro"
        component={Intro}
        durationInFrames={300} // 10 seconds at 30fps
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="PBPOutro"
        component={Outro}
        durationInFrames={270} // 9 seconds at 30fps
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
