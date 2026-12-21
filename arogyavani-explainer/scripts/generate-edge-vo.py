import asyncio
import os
import subprocess
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parent.parent
AUDIO_DIR = ROOT / "public" / "audio"
VOICE = os.environ.get("EDGE_TTS_VOICE", "en-US-AndrewNeural")
RATE = os.environ.get("EDGE_TTS_RATE", "+0%")

BEATS = [
    (
        "vo_01_gap",
        "When a patient leaves the hospital, recovery begins at home. Yet between discharge and the next clinic visit, most follow-up simply disappears.",
    ),
    (
        "vo_02_survey",
        "In Andhra Pradesh, roughly eighty lakh residents manage severe chronic conditions. A Visakhapatnam tribal Agency survey found zero of seventy-two empanelled hospitals inside Agency mandals, and sixty-one percent of patients still paying out of pocket. Apps and portals cannot close that gap when households rely on basic keypad phones.",
    ),
    (
        "vo_03_sanjeevani",
        "Project Sanjeevani is unifying sixty health portals and forty-one free village tests across eighteen hundred clinics in twenty-eight districts. But its four hundred thirty-three crore budget excludes ongoing AI and cloud compute. Any follow-up layer has to stay radically efficient.",
    ),
    (
        "vo_04_ui_assembly",
        "ArogyaVani plugs directly downstream of Sanjeevani CareX. No new patient apps. No passwords. Every discharge automatically triggers a scheduled voice check-in, a caretaker handoff, and a live operations feed.",
    ),
    (
        "vo_05_call",
        "Patients answer on any ordinary keypad phone in their own language. Press one for okay. Press two for a missed dose or mild issue. And if a household has no phone at all, the alert routes straight to their caretaker and local ASHA worker.",
    ),
    (
        "vo_06_safety",
        "Urgent replies never trigger blind panic. A negation guard filters phrases like no fever, and a two-step check lets callers cancel accidental presses, while confirmed emergencies transfer straight to one-zero-four or one-zero-eight with full diagnosis context.",
    ),
    (
        "vo_07_data",
        "Running live AI on every call would break public health budgets. By using rules and pre-recorded voice for routine replies, our illustrative model shifts roughly ninety percent of check-ins off live AI, reserving compute only for open-ended symptoms.",
    ),
    (
        "vo_08_finale",
        "ArogyaVani. Live today. Built for every patient Sanjeevani reaches.",
    ),
]


async def main() -> None:
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    for stem, text in BEATS:
        mp3_path = AUDIO_DIR / f"{stem}.tmp.mp3"
        wav_path = AUDIO_DIR / f"{stem}.wav"
        print(f"Generating {stem}.wav ({VOICE}) ...", flush=True)
        communicate = edge_tts.Communicate(text, voice=VOICE, rate=RATE)
        await communicate.save(str(mp3_path))
        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-v",
                "error",
                "-i",
                str(mp3_path),
                "-ar",
                "44100",
                "-ac",
                "1",
                "-c:a",
                "pcm_s16le",
                str(wav_path),
            ],
            check=True,
        )
        mp3_path.unlink(missing_ok=True)
        dur = subprocess.check_output(
            [
                "ffprobe",
                "-v",
                "error",
                "-show_entries",
                "format=duration",
                "-of",
                "default=noprint_wrappers=1:nokey=1",
                str(wav_path),
            ],
            text=True,
        ).strip()
        print(f"  saved {stem}.wav ({float(dur):.2f}s)", flush=True)


if __name__ == "__main__":
    asyncio.run(main())
