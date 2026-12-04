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
        pattern == 'raise' and attachment == 'rope')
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
        if ('hinged' in variant or 'incline' in variant
                or pattern in {'straightPull', 'overhead'}):
            lean = .20
    torso = (0, .46 * math.cos(lean), .46 * math.sin(lean))
    upper = add(hip, torso)
    if pattern == 'crunch':
        upper = add(hip, (0, .46 - .16 * t, .02 + .27 * t))

    neck = add(upper, (0, .095, .02))
    head = add(neck, (0, .095, .021 + (.05 * t if pattern == 'crunch' else 0)))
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
                knee = add(side_hip, (.43 * math.sin(angle), -.43 * math.cos(angle), .045))
                foot = add(knee, (.42 * math.sin(angle), -.42 * math.cos(angle), .07))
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
            reach = (sign == -1) or not side
            target = add(shoulder, (.05 * sign, -.31, .46 if reach and not behind else .10))
            if side and sign == -1:
                target = (-.45 if pattern == 'hipOut' else .35, 1.0, .32)
            elbow, hand = aimed_limb(shoulder, target, (.6 * sign, -1, 0))
        elif pattern in {'curl', 'hammer', 'reverseCurl', 'pushdown', 'ropePush', 'vPush'}:
            elbow = add(shoulder, (.015 * sign, -.274, .034))
            curl = pattern in {'curl', 'hammer', 'reverseCurl'}
            angle = 14 + 108 * t if curl else 89 - 77 * t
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
                start = (upper[1] + .47, .24)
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
                start = finish = (head[1] - .035, head[2] + .035)
                pole = (.86 * sign, -.90, .14)
            elif pattern == 'shrug':
                shoulder = add(shoulder, (0, .065 * t, 0))
                start = finish = (shoulder[1] - .54, .09)
                pole = (.16 * sign, -.20, -.5)
            else:
                start = finish = (upper[1] - .55, -.10 if pattern == 'pullThrough' else .24 + torso[2])
                pole = (.16 * sign, -.50, .20)
                if pattern == 'pullThrough':
                    spacing = .068
            target = (spacing * sign, start[0] + (finish[0] - start[0]) * t, start[1] + (finish[1] - start[1]) * t)
            elbow, hand = aimed_limb(shoulder, target, pole)
        arms.append((shoulder, elbow, hand))

    return hip, upper, arms, lower


def main():
    source = "import { attachmentExercises } from './cable-attachments.js'; console.log(JSON.stringify(attachmentExercises));"
    exercises = json.loads(subprocess.check_output(
        ['node', '--input-type=module', '-e', source], cwd=ROOT, text=True))
    tracks = {}
    for item in exercises:
        samples = []
        for index in range(13):
            hip, upper, arms, legs = pose(item, index / 12)
            positions = [hip, upper]
            for arm, leg in zip(arms, legs):
                positions.extend(arm)
                positions.extend(leg)
            samples.append([round(value, 4) for position in positions for value in position])
        tracks[item['id']] = samples
    path = ROOT / 'models' / 'attachment-poses.json'
    path.write_text(json.dumps(tracks, separators=(',', ':')) + '\n')


if __name__ == '__main__':
    main()
