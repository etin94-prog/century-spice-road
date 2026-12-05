from argparse import ArgumentParser
from pathlib import Path

from PIL import Image

# Order matches portrait slots 300–323 in splendor-cast.js.
ACTIONS = [
    ("chiikawa", "chicken_eye_lightning", "trident_spin_tornado"),
    ("hachiware", "guitar_notes", "tanuki_kick_gas"),
    ("usagi", "sunglasses_dance", "fire_staff"),
    ("momonga", "scary_chainsaw_charge", "yellow_candy_spit"),
    ("rakko", "x_slash", "dessert_jump_v1"),
    ("kurimanju", "chestnut_skewer_jabs", "draft_beer_big_burp"),
    ("shisa", "hula_flowers", "cooking"),
    ("koshoten", "scroll_book", "crab_claws"),
    ("shimajiro", "sumo_push", "spoon_red_bomb"),
    ("anoko", "actions/tail_attack", "actions/arm_left"),
    ("dekatsuyo", "charge_fire", "tongue_whip"),
    ("seiren", "direct_attack", "song_roots"),
]
MAX_FRAMES = 19


def frame_times(count):
    step, remainder = divmod(1360, count - 2)
    return [105] + [step + (i < remainder) for i in range(count - 2)] + [115]


def load_sample(folder):
    runs = {}
    for file in folder.rglob("frame-*.png"):
        if file.stem.removeprefix("frame-").isdigit():
            runs.setdefault(file.parent, []).append(file)
    if not runs:
        raise ValueError(f"No animation frames in {folder}")

    sequence = sorted(max(runs.values(), key=len))
    count = min(len(sequence), MAX_FRAMES)
    if count < 4:
        raise ValueError(f"Expected at least four frames in {folder}")
    end = len(sequence) - 1
    indices = [round(i * end / (count - 1)) for i in range(count)]
    # Preserve the same opening pose as the printed card.
    opening = round(end * 3 / 8)
    indices[min(range(len(indices)), key=lambda i: abs(indices[i] - opening))] = opening
    split = indices.index(opening)
    frames = []
    for index in indices[split:] + indices[:split]:
        with Image.open(sequence[index]) as frame:
            frames.append(frame.convert("RGBA"))

    boxes = [frame.getbbox() for frame in frames]
    boxes = [box for box in boxes if box]
    bounds = (
        min(box[0] for box in boxes),
        min(box[1] for box in boxes),
        max(box[2] for box in boxes),
        max(box[3] for box in boxes),
    )
    result = []
    for frame in frames:
        image = frame.crop(bounds)
        image.thumbnail((340, 340), Image.Resampling.LANCZOS)
        result.append(image)
    return result


def save_clip(frames, target):
    frames[0].save(
        target, save_all=True, append_images=frames[1:], duration=frame_times(len(frames)),
        loop=0, quality=75, method=5, minimize_size=True,
    )


def main():
    parser = ArgumentParser(description="Build private Woodland purchase motion clips.")
    parser.add_argument("assets", type=Path, help="Path to the local character assets folder")
    args = parser.parse_args()
    output = Path(__file__).resolve().parents[1] / "dist" / "art" / "private-themes"
    output.mkdir(parents=True, exist_ok=True)

    for actor_index, (actor, *actions) in enumerate(ACTIONS):
        for variant, action in enumerate(actions):
            slot = 300 + actor_index * 2 + variant
            frames = load_sample(args.assets / actor / action)
            target = output / f"woodland-motion-{slot}.webp"
            save_clip(frames, target)


if __name__ == "__main__":
    main()
