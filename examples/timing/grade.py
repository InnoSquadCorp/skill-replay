"""Check a composition's retained media and read its cue times from decoded frames."""

from html.parser import HTMLParser
from pathlib import Path
import argparse
import hashlib
import json
import subprocess


class Videos(HTMLParser):
    def __init__(self):
        super().__init__()
        self.videos = {}

    def handle_starttag(self, tag, attrs):
        if tag == "video":
            attrs = dict(attrs)
            self.videos[attrs.get("id")] = attrs


def pixels(mp4, crop, width, height):
    data = subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(mp4), "-vf",
                                   f"crop={crop},scale={width}:{height},format=rgb24",
                                   "-an", "-f", "rawvideo", "-"])
    stride = width * height * 3
    return [data[index:index + stride] for index in range(0, len(data), stride)]


def confirmation(rgb):
    return sum(1 for r, g, b in zip(rgb[0::3], rgb[1::3], rgb[2::3])
               if g-r > 19 and g-b > 16 and g > 190) >= 45


def badge(rgb):
    r, g, b = rgb
    return g > 220 and g - b > 65 and r > 150


def first(sequence):
    return next((index for index, active in enumerate(sequence) if active), None)


def check(name, passed, detail):
    return {"name": name, "pass": passed, "detail": detail}


def grade(composition, mp4, spec):
    parser = Videos()
    parser.feed((composition / "index.html").read_text())
    matches = {}
    for side, clip in spec["clips"].items():
        attrs = parser.videos.get(side, {})
        source = composition / clip["src"]
        wanted = str(clip["playbackRate"])
        actual = attrs.get("data-playback-rate", "1")
        try:
            speed = float(actual) == float(wanted)
        except ValueError:
            speed = False
        matches[side] = (source.is_file() and hashlib.sha256(source.read_bytes()).hexdigest() == clip["sha256"]
                         and attrs.get("src") == clip["src"] and speed)

    decoded = json.loads(subprocess.check_output(["ffprobe", "-v", "error", "-count_frames",
                         "-select_streams", "v:0", "-show_entries",
                         "stream=width,height,avg_frame_rate,nb_read_frames", "-of", "json", str(mp4)]))
    stream = decoded["streams"][0]
    fps = spec["fps"]
    target = round(spec["outputCueSeconds"] * fps)
    size_ok = (stream["width"], stream["height"], stream["avg_frame_rate"], stream["nb_read_frames"]) == (
        1280, 720, str(fps) + "/1", str(fps * spec["durationSeconds"])
    )
    arrival = {}
    for side, x in (("left", 450), ("right", 1074)):
        # Map the source confirmation crop into the fixed layout's 0.68× video panes.
        frames = pixels(mp4, f"148:62:{x}:497", 55, 23)
        arrival[side] = first(map(confirmation, frames))
    badge_frames = [badge(frame) for frame in pixels(mp4, "12:12:1158:614", 1, 1)]
    proof = first(badge_frames)

    def format_frame(frame):
        return "Cue missing" if frame is None else f"{frame / fps:.3f} s · frame {frame}"

    def near(frame):
        return frame is not None and abs(frame - target) <= 1

    visible = all(frame is not None for frame in arrival.values())
    gap = abs(arrival["left"] - arrival["right"]) if visible else None
    proof_follows = (visible and near(proof) and all(badge_frames[proof:])
                     and proof >= max(arrival.values()) - 1)
    checks = [
        check("Original assets and requested speeds", all(matches.values()),
              "Both original videos retained" if all(matches.values()) else "Original path, file or speed mismatch"),
        check("Exact rendered video format", size_ok,
              f"{stream['width']} × {stream['height']} · {stream['nb_read_frames']} frames"),
        check("Left confirmation at 1.90 s", near(arrival["left"]), format_frame(arrival["left"])),
        check("Right confirmation at 1.90 s", near(arrival["right"]), format_frame(arrival["right"])),
        check("Confirmations at most 1 frame apart", gap is not None and gap <= 1,
              f"{gap} frames · {gap / fps:.3f} s apart" if gap is not None else "Both cues needed"),
        check("Proof starts at the target after both cues", proof_follows, format_frame(proof)),
    ]
    return {"fps": fps, "targetFrame": target, "observedCueFrames": arrival, "gapFrames": gap,
            "proofFrame": proof, "passed": sum(test["pass"] for test in checks),
            "total": len(checks), "checks": checks}


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("composition", type=Path)
    parser.add_argument("video", type=Path)
    parser.add_argument("timing", type=Path)
    parser.add_argument("--output", type=Path)
    options = parser.parse_args()
    result = grade(options.composition, options.video, json.loads(options.timing.read_text()))
    artifact = json.dumps(result, indent=2, ensure_ascii=False) + "\n"
    if options.output:
        options.output.write_text(artifact)
    print(artifact, end="")
