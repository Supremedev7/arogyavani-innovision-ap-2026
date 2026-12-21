import type React from "react";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadStix } from "@remotion/google-fonts/STIXTwoText";
import { AbsoluteFill, Composition } from "remotion";
import { SCENE_FRAMES_DEFAULT } from "./data/filmData";
import {
  ExplainerFilm,
  TRANSITION_FRAMES,
  type FilmDurations,
} from "./ExplainerFilm";
import { Scene1ProblemGap } from "./scenes/Scene1ProblemGap";
import { Scene2SurveyData } from "./scenes/Scene2SurveyData";
import { Scene3Sanjeevani } from "./scenes/Scene3Sanjeevani";
import { Scene4UiAssembly } from "./scenes/Scene4UiAssembly";
import { Scene5VoiceCall } from "./scenes/Scene5VoiceCall";
import { Scene6SafetyFlow } from "./scenes/Scene6SafetyFlow";
import { Scene7GraphsAndSim } from "./scenes/Scene7GraphsAndSim";
import { Scene8Finale } from "./scenes/Scene8Finale";
import { REEL_V2_TOTAL, ReelV2 } from "./v2/ReelV2";

const { fontFamily: stixFamily } = loadStix("normal", {
  weights: ["400", "500", "600", "700"],
  subsets: ["latin"],
});
loadStix("italic", { weights: ["400", "500"], subsets: ["latin"] });
const { fontFamily: interFamily } = loadInter("normal", {
  weights: ["400", "500", "600", "700"],
  subsets: ["latin"],
});

const wrap = (Scene: React.FC) => {
  const Wrapped: React.FC = () => (
    <AbsoluteFill
      style={
        {
          "--font-stix": stixFamily,
          "--font-inter": interFamily,
          fontFamily: interFamily,
        } as React.CSSProperties
      }
    >
      <Scene />
    </AbsoluteFill>
  );
  return Wrapped;
};

const DEFAULT_FILM_PROPS: FilmDurations = {
  ...SCENE_FRAMES_DEFAULT,
  withVoiceover: true,
};

const TOTAL_FRAMES =
  DEFAULT_FILM_PROPS.s1 +
  DEFAULT_FILM_PROPS.s2 +
  DEFAULT_FILM_PROPS.s3 +
  DEFAULT_FILM_PROPS.s4 +
  DEFAULT_FILM_PROPS.s5 +
  DEFAULT_FILM_PROPS.s6 +
  DEFAULT_FILM_PROPS.s7 +
  DEFAULT_FILM_PROPS.s8 -
  7 * TRANSITION_FRAMES;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="ArogyaVaniFilm"
        component={ExplainerFilm as unknown as React.FC<Record<string, unknown>>}
        durationInFrames={TOTAL_FRAMES}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={DEFAULT_FILM_PROPS as unknown as Record<string, unknown>}
      />
      <Composition
        id="ArogyaVaniReelV2"
        component={ReelV2}
        durationInFrames={REEL_V2_TOTAL}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition id="S1-ProblemGap" component={wrap(Scene1ProblemGap)} durationInFrames={SCENE_FRAMES_DEFAULT.s1} fps={30} width={1920} height={1080} />
      <Composition id="S2-SurveyData" component={wrap(Scene2SurveyData)} durationInFrames={SCENE_FRAMES_DEFAULT.s2} fps={30} width={1920} height={1080} />
      <Composition id="S3-Sanjeevani" component={wrap(Scene3Sanjeevani)} durationInFrames={SCENE_FRAMES_DEFAULT.s3} fps={30} width={1920} height={1080} />
      <Composition id="S4-UiAssembly3D" component={wrap(Scene4UiAssembly)} durationInFrames={SCENE_FRAMES_DEFAULT.s4} fps={30} width={1920} height={1080} />
      <Composition id="S5-VoiceCall3D" component={wrap(Scene5VoiceCall)} durationInFrames={SCENE_FRAMES_DEFAULT.s5} fps={30} width={1920} height={1080} />
      <Composition id="S6-SafetyFlow" component={wrap(Scene6SafetyFlow)} durationInFrames={SCENE_FRAMES_DEFAULT.s6} fps={30} width={1920} height={1080} />
      <Composition id="S7-GraphsAndSim" component={wrap(Scene7GraphsAndSim)} durationInFrames={SCENE_FRAMES_DEFAULT.s7} fps={30} width={1920} height={1080} />
      <Composition id="S8-Finale" component={wrap(Scene8Finale)} durationInFrames={SCENE_FRAMES_DEFAULT.s8} fps={30} width={1920} height={1080} />
    </>
  );
};
