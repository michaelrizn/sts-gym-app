"""Generate joint trajectories for the 3D attachment exercises.

Run with Python 3 and Node.js. Coordinates are in metres, with Y up.
"""
import json
import math
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parents[1]


def add(a, b):
    return tuple(x + y for x, y in zip(a, b))


def sub(a, b):
    return tuple(x - y for x, y in zip(a, b))


def scale(a, k):
    return tuple(x * k for x in a)


def mix(a, b, t):
    return add(a, scale(sub(b, a), t))


def unit(a):
    return scale(a, 1 / max(.0001, math.hypot(*a)))


def dot(a, b):
    return sum(x * y for x, y in zip(a, b))


def aimed_limb(start, end, pole, first=.275, second=.29):
    """Solve an elbow from a desired hand position and a bend direction."""
    direction = sub(end, start)
    length = max(.08, min(first + second - .008, math.hypot(*direction)))
    forward = unit(direction)
    pole = unit(sub(pole, scale(forward, dot(pole, forward))))
    along = (first ** 2 + length ** 2 - second ** 2) / (2 * length)
    bend = math.sqrt(max(0, first ** 2 - along ** 2))
    return add(start, add(scale(forward, along), scale(pole, bend))), add(start, scale(forward, length))


def down(angle, length):
    angle = math.radians(angle)
    return 0, -length * math.cos(angle), length * math.sin(angle)


def pose(item, t):
    pattern, variant, attachment = (item[key] for key in ('pattern', 'variant', 'attachment'))
    kneeled = 'kneeling' in variant or pattern == 'crunch'
    legs = attachment == 'ankle-cuff'
    behind = pattern in {'overhead', 'pullThrough', 'kneeDrive', 'kneeExtension'} or (
        pattern == 'raise')
    side = pattern in {'hipOut', 'hipIn'}
    lean = 0
    hip = (0, .90, 0)
    if kneeled:
        hip = (0, .51, -.18)
    if pattern in {'deadlift', 'pullThrough'}:
        lean = .51 * (1 - t)
        hip = (0, .90 - .08 * (1 - t), -.22 * (1 - t))
    if pattern == 'squat':
        hip = (0, .90 - .39 * t, -.32 * t)
        lean = .20 * t
    if pattern in {'row', 'straightPull', 'overhead', 'hipBack', 'hipOut'}:
        if ((pattern == 'row' and (attachment != 'parallel-grip' or variant == 'hinged-row'))
                or 'incline' in variant
                or pattern in {'straightPull', 'overhead'}):
            lean = .20
    torso = (0, .46 * math.cos(lean), .46 * math.sin(lean))
    upper = add(hip, torso)
    if pattern == 'crunch':
        lean = .43 + .60 * t
        upper = add(hip, (0, .46 * math.cos(lean), .46 * math.sin(lean)))
        # Hands stay next to the temples as the torso flexes.
        temples = add(upper, (0, .15 * math.cos(lean) - .08 * math.sin(lean),
                              .15 * math.sin(lean) + .08 * math.cos(lean)))
    spacing = {'rope': .14, 'straight-bar': .17, 'v-bar': .13, 'parallel-grip': .105, 'lat-bar': .26}.get(attachment, .12)
    if 'wide' in variant:
        spacing = .35
    if attachment == 'lat-bar' and ('medium' in variant or 'underhand' in variant or pattern in {'deadlift', 'shrug'}):
        spacing = .18

    arms, lower = [], []
    for sign in (-1, 1):
        shoulder = add(upper, (.18 * sign, 0, 0))
        side_hip = add(hip, (.097 * sign, 0, 0))
        if kneeled:
            knee = (.115 * sign, .073, -.035)
            foot = (.123 * sign, .047, -.46)
        elif pattern == 'squat' or pattern in {'deadlift', 'pullThrough'}:
            foot = (.15 * sign, .043, .055)
            knee, foot = aimed_limb(side_hip, foot, (0, .20, 1), .43, .43)
        else:
            stagger = ('split-stance' in variant or pattern == 'overhead')
            knee = (.11 * sign, .465, .065 + (.12 * sign if stagger else 0))
            foot = (.122 * sign, .048, .014 + (.20 * sign if stagger else 0))

        if legs and sign == 1:
            if pattern in {'hipBack', 'diagonal'}:
                out = .23 * t if pattern == 'diagonal' else 0
                knee = add(side_hip, (out * .5, -.43 + .06 * t, -.24 * t))
                foot = add(knee, (out * .5, -.405 + .07 * t, -.25 * t))
            elif pattern in {'hipOut', 'hipIn'}:
                angle = math.radians((6 + 30 * t) if pattern == 'hipOut' else (29 - (42 if 'cross' in variant else 29) * t))
                knee = add(side_hip, (.43 * math.sin(angle), -.43 * math.cos(angle), .12 if 'cross' in variant else .045))
                foot = add(knee, (.42 * math.sin(angle), -.42 * math.cos(angle), .12 if 'cross' in variant else .07))
            elif pattern == 'kneeCurl':
                knee = add(side_hip, (.016, -.42, .02))
                foot = add(knee, down(-9 - 79 * t, .42))
            elif pattern == 'kneeDrive':
                knee = add(side_hip, down(13 + 61 * t, .43))
                foot = add(knee, down(-7 - 13 * t, .42))
            elif pattern == 'kneeExtension':
                knee = add(side_hip, down(39, .43))
                foot = add(knee, down(-42 + 75 * t, .421))
        lower.append((side_hip, knee, foot))

        if legs:
            reach = not side
            target = add(shoulder, (.05 * sign, -.31, .46 if reach and not behind else .10))
            if side and sign == (1 if pattern == 'hipIn' else -1):
                target = (-.45 if pattern == 'hipOut' else .45, 1.0, .32)
            elbow, hand = aimed_limb(shoulder, target, (.6 * sign, -1, 0))
        elif pattern in {'curl', 'hammer', 'reverseCurl', 'pushdown', 'ropePush', 'vPush'}:
            elbow = add(shoulder, (.015 * sign, -.274, .034))
            curl = pattern in {'curl', 'hammer', 'reverseCurl'}
            angle = 36 + 86 * t if curl else 89 - 77 * t
            hand = add(elbow, down(angle, .28))
            hand = (spacing * sign * (1 + (.30 * t if pattern == 'ropePush' else 0)), hand[1], hand[2])
        elif pattern == 'overhead':
            elbow = add(shoulder, (.018 * sign, .24, .12))
            hand = add(elbow, down(-108 - 96 * t, .29))
            hand = (spacing * sign, hand[1], hand[2])
        elif pattern in {'raise', 'straightPull'}:
            angle = (6 + 75 * t) if pattern == 'raise' else (127 - 113 * t)
            elbow = add(shoulder, down(angle, .27))
            hand = add(elbow, down(angle + 10, .29))
            elbow = (mix((shoulder[0],), (spacing * sign,), .45)[0], elbow[1], elbow[2])
            hand = (spacing * sign, hand[1], hand[2])
        else:
            if pattern == 'latPull':
                underhand = item.get('palm') == 'up' or 'underhand' in variant
                start = (upper[1] + (.42 if underhand else .47), .24)
                finish = (upper[1] - .07, upper[2] + .21 if kneeled else .19)
                pole = (.85 * sign, -.65, -.59)
            elif pattern == 'facePull':
                start, finish = (upper[1] + .055, .53), (upper[1] + .19, .13)
                spacing = .10 + .17 * t
                pole = (sign, -.06, -.46)
            elif pattern == 'highRow':
                start, finish = (upper[1] + .055, .53), (upper[1] - .025, .18)
                pole = (sign, -.06, -.46)
            elif pattern == 'row':
                start, finish, pole = (upper[1] - .31, .43 + torso[2]), (upper[1] - .31, .15 + torso[2]), (.32 * sign, -.18, -.95)
            elif pattern == 'crunch':
                start = finish = temples[1:]
                pole = (.86 * sign, -.90, .14)
            elif pattern == 'shrug':
                shoulder = add(shoulder, (0, .055 * t, 0))
                elbow = add(shoulder, (0, -.274, .018))
                hand = add(elbow, (0, -.278, .08))
                arms.append((shoulder, elbow, hand))
                continue
            else:
                start = finish = (upper[1] - .55, -.10 if pattern == 'pullThrough' else .24 + torso[2])
                pole = (.16 * sign, -.50, .20)
                if pattern == 'pullThrough':
                    spacing = .068
            target = (spacing * sign, start[0] + (finish[0] - start[0]) * t, start[1] + (finish[1] - start[1]) * t)
            elbow, hand = aimed_limb(shoulder, target, pole)
        arms.append((shoulder, elbow, hand))

    return hip, upper, arms, lower


def standing_pose(item, t):
    """Pose a symmetrical dumbbell lift with stationary feet and a level pelvis."""
    pattern = item['pattern']
    hip, lean = (0, .878, .004), 0
    if pattern in {'bent-over-row', 'reverse-fly'}:
        hip, lean = (0, .833, -.19), math.radians(53)
    if pattern == 'romanian-deadlift':
        hip = (0, .878 - .053 * t, .004 - .21 * t)
        lean = math.radians(65 * t)
    if pattern == 'squat':
        hip = (0, .878 - .34 * t, .004 - .26 * t)
        lean = math.radians(26 * t)
    upper = add(hip, (0, .501 * math.cos(lean), -.01 + .501 * math.sin(lean)))
    arms, legs = [], []
    for sign in (-1, 1):
        shoulder = add(upper, (.163 * sign, 0, 0))
        side_hip = add(hip, (.09 * sign, 0, 0))
        foot = (.165 * sign, .067, .035)
        knee, _ = aimed_limb(side_hip, foot, (.18 * sign, 0, 1), .424, .391)
        legs.append((side_hip, knee, foot))

        if pattern == 'bent-over-row':
            hand = mix(add(shoulder, (.055 * sign, -.50, .04)),
                       add(shoulder, (.06 * sign, -.28, -.24)), t)
            elbow, hand = aimed_limb(shoulder, hand, (.23 * sign, 0, -1), .272, .245)
        elif pattern == 'reverse-fly':
            # Keep each elbow softly bent as the upper arm sweeps outward.
            angle = math.radians(5 + 81 * t)
            elbow = add(shoulder, (.272 * sign * math.sin(angle), -.272 * math.cos(angle), .01))
            wrist_angle = angle - math.radians(11)
            hand = add(elbow, (.245 * sign * math.sin(wrist_angle), -.245 * math.cos(wrist_angle), .04))
        else:
            width = .30 if pattern == 'squat' else .17
            hand_z = .051 if pattern == 'squat' else .115 + .07 * t
            hand = (width * sign, shoulder[1] - .493, hand_z)
            elbow, hand = aimed_limb(shoulder, hand, (.2 * sign, 0, -.8), .272, .245)
        arms.append((shoulder, elbow, hand))

    return hip, upper, arms, legs


def dumbbell_variant_pose(item, t):
    pattern = item['pattern']
    if item.get('hingedSeat'):
        _, _, arms, _ = standing_pose(item, t)
        hip = (0, .480, .01)
        lean = math.radians(53)
        upper = add(hip, (0, .501 * math.cos(lean), -.01 + .501 * math.sin(lean)))
        stand_upper = (0, .833 + .501 * math.cos(lean), -.20 + .501 * math.sin(lean))
        offset = sub(upper, stand_upper)
        arms = [tuple(add(p, offset) for p in arm) for arm in arms]
        if pattern == 'bent-over-row':
            arms = [tuple(add(p, (sign * .035 * i, 0, 0)) for i, p in enumerate(arm))
                    for sign, arm in zip((-1, 1), arms)]
        legs = [((.093 * sign, .48, .01), (.14 * sign, .43, .43), (.14 * sign, .042, .50))
                for sign in (-1, 1)]
        return hip, upper, arms, legs

    squat_progress = t
    foot_progress = 1
    if pattern == 'reverse-lunge':
        foot_progress = min(1, t / .40)
        squat_progress = max(0, (t - .36) / .64)
    calf = pattern == 'calf-raise'
    hip = (0, .875 + .07 * t, .04 * t) if calf else (
        0, .867 - .060 * foot_progress - .26 * squat_progress,
        .235 - .27 * foot_progress + .065 * squat_progress)
    lean = 0 if calf else math.radians(8 * squat_progress)
    upper = add(hip, (0, .50 * math.cos(lean), -.01 + .50 * math.sin(lean)))
    arms, legs = [], []
    for sign in (-1, 1):
        shoulder = add(upper, (.163 * sign, 0, 0))
        elbow = add(shoulder, (.040 * sign, -.268, .016))
        wrist = add(elbow, (.018 * sign, -.242, .025))
        arms.append((shoulder, elbow, wrist))
        side_hip = add(hip, (.093 * sign, 0, 0))
        if calf:
            foot = (.11 * sign, .067 + .07 * t, .034 + .04 * t)
        elif sign > 0:
            foot = (.125, .067, .28)
        else:
            foot = (-.125, .067 + .07 * foot_progress + .062 * math.sin(math.pi * foot_progress),
                    .26 - .69 * foot_progress)
        knee, _ = aimed_limb(side_hip, foot, (.12 * sign, 0, 1), .424, .391)
        legs.append((side_hip, knee, foot))

    return hip, upper, arms, legs


def lat_pulldown_pose(item, t):
    if not item['seated']:
        return pose(item, t)

    hip = (0, .669, 0)
    upper = (0, 1.159, -.068)
    spacing = item['spacing']
    arms, legs = [], []
    for sign in (-1, 1):
        shoulder = add(upper, (.163 * sign, 0, 0))
        side_hip = add(hip, (.093 * sign, 0, 0))
        knee = (.148 * sign, .49, .38)
        foot = (.245 * sign, .067, .426)
        if item['grip'] == 'single' and sign == -1:
            target = (-.157, .622, .15)
            pole = (-1, -.13, -.09)
        else:
            width = spacing + (.005 if item['attachment'] == 'lat-bar' else 0)
            target = (width * sign, 1.646 - .48 * t, .154 - .042 * t)
            flare = .72 if item['variant'] == 'wide' else .31 if item['variant'] == 'medium' else .12
            if item['variant'] == 'parallel':
                flare = .38  # Keep the elbow pole clear of the line of pull at full reach.
            pole = (flare * sign, -1, -.46)
        elbow, hand = aimed_limb(shoulder, target, pole, .272, .245)
        arms.append((shoulder, elbow, hand))
        legs.append((side_hip, knee, foot))
    return hip, upper, arms, legs


def write_poses(exercises, pose_for, filename):
    tracks = {}
    for item in exercises:
        samples = []
        for index in range(13):
            hip, upper, arms, legs = pose_for(item, index / 12)
            positions = [hip, upper]
            for arm, leg in zip(arms, legs):
                positions.extend(arm)
                positions.extend(leg)
            samples.append([round(value, 4) for position in positions for value in position])
        tracks[item['id']] = samples
    path = ROOT / 'models' / filename
    path.write_text(json.dumps(tracks, separators=(',', ':')) + '\n')


def main():
    source = """
      import { attachmentExercises } from './cable-attachments.js';
      import { latPulldownExercises } from './lat-pulldown-exercises.js';
      import { standingDumbbellExercises } from './standing-dumbbells.js';
      import { benchVariants, standingVariants } from './dumbbell-variants.js';
      console.log(JSON.stringify([attachmentExercises, standingDumbbellExercises.filter((item) => item.articulated), latPulldownExercises, [...benchVariants, ...standingVariants].filter((item) => item.articulated)]));
    """
    attachment_exercises, standing_exercises, lat_exercises, variants = json.loads(subprocess.check_output(
        ['node', '--input-type=module', '-e', source], cwd=ROOT, text=True))
    write_poses(attachment_exercises, pose, 'attachment-poses.json')
    write_poses(standing_exercises, standing_pose, 'standing-dumbbell-poses.json')
    write_poses(lat_exercises, lat_pulldown_pose, 'lat-pulldown-poses.json')
    write_poses(variants, dumbbell_variant_pose, 'dumbbell-variant-poses.json')


if __name__ == '__main__':
    main()
