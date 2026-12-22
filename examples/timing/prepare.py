"""Build identical A/B inputs from the captured CSV fixture recordings."""

from pathlib import Path
import hashlib
import json
import shutil
import subprocess
import sys

HERE = Path(__file__).resolve().parent
FPS = 30


def call(args):
    return subprocess.check_output(["ffmpeg", "-v", "error", *args])


def cue_frame(source):
    rgb = call(["-i", str(source), "-vf", "crop=220:92:580:402,scale=55:23,format=rgb24",
                "-an", "-f", "rawvideo", "-"])
    stride = 55 * 23 * 3
    for index in range(0, len(rgb), stride):
        pixels = rgb[index:index + stride]
        count = sum(1 for r, g, b in zip(pixels[0::3], pixels[1::3], pixels[2::3])
                    if g-r > 19 and g-b > 16 and g > 190)
        if count >= 45:
            return index // stride
    raise ValueError(f"No confirmation detected in {source}")


def digest(file):
    return hashlib.sha256(file.read_bytes()).hexdigest()


def prepare(captures, out):
    source = out / "source"
    media = source / "media"
    media.mkdir(parents=True, exist_ok=False)
    timing = {"outputCueSeconds": 1.9, "durationSeconds": 6, "fps": FPS, "clips": {}}
    for name, original, pad, rate in (("left", "without", 44, 1), ("right", "with", 91, 1.25)):
        input_file = captures / (original + ".mp4")
        output_file = media / (name + ".mp4")
        initial_cue = cue_frame(input_file)
        call(["-nostdin", "-i", str(input_file), "-vf",
              f"tpad=start={pad}:start_mode=clone:stop=120:stop_mode=clone",
              "-an", "-c:v", "libx264", "-pix_fmt", "yuv420p", str(output_file)])
        observed = cue_frame(output_file)
        if observed != initial_cue + pad:
            raise ValueError(f"Unexpected cue frame for {name}: {observed}")
        timing["clips"][name] = {
            "src": "media/" + output_file.name, "clipStartSeconds": 0.4, "playbackRate": rate,
            "sourceCueFrame": observed, "sourceFps": FPS, "sha256": digest(output_file),
        }

    (source / "timing.json").write_text(json.dumps(timing, indent=2) + "\n")
    for name in ("AGENTS.md", "index.html"):
        shutil.copyfile(HERE / name, source / name)
    for name in ("task.txt", "protocol.md"):
        shutil.copyfile(HERE / name, out / name)
    for arm in ("without_skill", "with_skill"):
        shutil.copytree(source, out / arm / "outputs")
    return timing


if __name__ == "__main__":
    print(json.dumps(prepare(Path(sys.argv[1]), Path(sys.argv[2])), indent=2))
