import type React from "react";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadStix } from "@remotion/google-fonts/STIXTwoText";
import { Audio } from "@remotion/media";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { Scene1ProblemGap } from "./scenes/Scene1ProblemGap";
import { Scene2SurveyData } from "./scenes/Scene2SurveyData";
import { Scene3Sanjeevani } from "./scenes/Scene3Sanjeevani";
import { Scene4UiAssembly } from "./scenes/Scene4UiAssembly";
import { Scene5VoiceCall } from "./scenes/Scene5VoiceCall";
import { Scene6SafetyFlow } from "./scenes/Scene6SafetyFlow";
import { Scene7GraphsAndSim } from "./scenes/Scene7GraphsAndSim";
import { Scene8Finale } from "./scenes/Scene8Finale";

const { fontFamily: stixFamily } = loadStix("normal", {
  weights: ["400", "500", "600", "700"],
  subsets: ["latin"],
});
loadStix("italic", { weights: ["400", "500"], subsets: ["latin"] });

const { fontFamily: interFamily } = loadInter("normal", {
  weights: ["400", "500", "600", "700"],
  subsets: ["latin"],
});

export interface FilmDurations {
  s1: number;
  s2: number;
  s3: number;
  s4: number;
  s5: number;
  s6: number;
  s7: number;
  s8: number;
  withVoiceover: boolean;
}

export const TRANSITION_FRAMES = 18;

export const ExplainerFilm: React.FC<FilmDurations> = ({
  s1,
  s2,
  s3,
  s4,
  s5,
  s6,
  s7,
  s8,
  withVoiceover,
}) => {
  return (
    <AbsoluteFill
      style={
        {
          "--font-stix": stixFamily,
          "--font-inter": interFamily,
          fontFamily: interFamily,
        } as React.CSSProperties
      }
    >
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={s1}>
          {withVoiceover && (
            <Sequence from={6} layout="none">
              <Audio src={staticFile("audio/vo_01_gap.wav")} />
            </Sequence>
          )}
          <Scene1ProblemGap />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: TRANSITION_FRAMES })}
        />

        <TransitionSeries.Sequence durationInFrames={s2}>
          {withVoiceover && (
            <Sequence from={8} layout="none">
              <Audio src={staticFile("audio/vo_02_survey.wav")} />
            </Sequence>
          )}
          <Scene2SurveyData />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={slide({ direction: "from-right" })}
          timing={linearTiming({ durationInFrames: TRANSITION_FRAMES })}
        />

        <TransitionSeries.Sequence durationInFrames={s3}>
          {withVoiceover && (
            <Sequence from={8} layout="none">
              <Audio src={staticFile("audio/vo_03_sanjeevani.wav")} />
            </Sequence>
          )}
          <Scene3Sanjeevani />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: TRANSITION_FRAMES })}
        />

        <TransitionSeries.Sequence durationInFrames={s4}>
          {withVoiceover && (
            <Sequence from={8} layout="none">
              <Audio src={staticFile("audio/vo_04_ui_assembly.wav")} />
            </Sequence>
          )}
          <Scene4UiAssembly />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={slide({ direction: "from-bottom" })}
          timing={linearTiming({ durationInFrames: TRANSITION_FRAMES })}
        />

        <TransitionSeries.Sequence durationInFrames={s5}>
          {withVoiceover && (
            <Sequence from={8} layout="none">
              <Audio src={staticFile("audio/vo_05_call.wav")} />
            </Sequence>
          )}
          <Scene5VoiceCall />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={slide({ direction: "from-right" })}
          timing={linearTiming({ durationInFrames: TRANSITION_FRAMES })}
        />

        <TransitionSeries.Sequence durationInFrames={s6}>
          {withVoiceover && (
            <Sequence from={8} layout="none">
              <Audio src={staticFile("audio/vo_06_safety.wav")} />
            </Sequence>
          )}
          <Scene6SafetyFlow />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: TRANSITION_FRAMES })}
        />

        <TransitionSeries.Sequence durationInFrames={s7}>
          {withVoiceover && (
            <Sequence from={8} layout="none">
              <Audio src={staticFile("audio/vo_07_data.wav")} />
            </Sequence>
          )}
          <Scene7GraphsAndSim />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: TRANSITION_FRAMES })}
        />

        <TransitionSeries.Sequence durationInFrames={s8}>
          {withVoiceover && (
            <Sequence from={10} layout="none">
              <Audio src={staticFile("audio/vo_08_finale.wav")} />
            </Sequence>
          )}
          <Scene8Finale />
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </AbsoluteFill>
  );
};
