"""Generate illustrated posters and 4×4 motion atlases for the attachment catalog.

Run with Python 3, Pillow and Node.js. The exercise definitions come from the
same module used by the site build. Coordinates are in metres, with Y up.
"""
import json
import math
from pathlib import Path
import subprocess

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
SIZE = (288, 216)
BACKGROUND = '#272421'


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
    anchor = (0, 2.03 if item['block'].startswith('Верхний') else .12, -.94 if behind else 1.03)
    if side:
        anchor = (-.98 if pattern == 'hipOut' else .98, .12, .34 if pattern == 'hipOut' else .10)

    spacing = {'rope': .14, 'straight-bar': .17, 'v-bar': .13, 'parallel-grip': .105, 'lat-bar': .26}.get(attachment, .12)
    if 'wide' in variant:
        spacing = .35
    if attachment == 'lat-bar' and ('medium' in variant or 'underhand' in variant or pattern in {'deadlift', 'shrug'}):
        spacing = .18

    hands, arms, lower = [], [], []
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
                start, finish, pole = (upper[1] + .47, .24), (upper[1] - .07, .19), (.85 * sign, -.65, -.59)
            elif pattern in {'facePull', 'highRow'}:
                start, finish = (upper[1] + .055, .53), (upper[1] + (.13 if pattern == 'facePull' else -.025), .18)
                if pattern == 'facePull':
                    spacing = .10 + .18 * t
                pole = (1 * sign, -.06, -.46)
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
        hands.append(hand)
        arms.append((shoulder, elbow, hand))

    return hip, upper, neck, head, anchor, hands, arms, lower


def render(item, t, size):
    hip, upper, neck, head, anchor, hands, arms, legs = pose(item, t)
    pattern, attachment = item['pattern'], item['attachment']
    # Use a three-quarter view; switch sides for the cross-body leg setup.
    bearing = .87 if anchor[0] <= 0 else -.76
    view = (math.sin(bearing), .055, math.cos(bearing))
    right = (math.cos(bearing), 0, -math.sin(bearing))
    floor = .03
    pixels = size[1] / 2.34
    picture = Image.new('RGB', size, BACKGROUND)
    canvas = ImageDraw.Draw(picture)
    shapes = []

    def project(p):
        return (size[0] * .50 + dot(p, right) * pixels,
                size[1] * .91 - (p[1] - .065 * dot(p, view)) * pixels)

    def line(a, b, color, width):
        canvas.line([project(a), project(b)], fill=color, width=max(1, round(width * pixels)))

    def limb(a, b, start, end, color, highlighted=False):
        shapes.append((dot(mix(a, b, .5), view), a, b, start, end, color, highlighted))

    for tick in range(-4, 5):
        distance = tick * .31
        line((distance, floor, -1.65), (distance, floor, 1.65), '#39322e', .009)
        line((-1.45, floor, distance), (1.45, floor, distance), '#39322e', .009)

    # A quiet outline of the rack makes the high or low cable origin readable.
    post = add(anchor, (-.10 if anchor[0] < 0 else .10, 0, -.05 if anchor[2] < 0 else .15))
    post_bottom, post_top = (post[0], .04, post[2]), (post[0], 2.15, post[2])
    line(post_bottom, post_top, '#63574e', .05)
    line(add(post_bottom, (-.24, 0, -.13)), add(post_bottom, (.22, 0, .17)), '#554943', .05)
    line(anchor, (post[0], anchor[1], post[2]), '#aa927c', .028)
    if attachment == 'ankle-cuff':
        support = add(hands[0], (0, -.025, .014))
        rail_base = (post[0], support[1], post[2])
        if anchor[2] < 0:
            rail_base = add(support, (-.30, 0, .07))
            line((rail_base[0], floor, rail_base[2]), rail_base, '#63574e', .039)
        line(rail_base, support, '#857265', .043)

    def disk(point, radius, color):
        x, y = project(point)
        radius *= pixels
        canvas.ellipse((x-radius, y-radius, x+radius, y+radius), fill=color)

    disk(anchor, .048, '#ad947b')
    disk(anchor, .023, BACKGROUND)
    if attachment == 'ankle-cuff':
        ankle = legs[1][2]
        clip = add(ankle, (0, .055, .018))
    else:
        center = mix(*hands, .5)
        direction = unit(sub(anchor, center))
        extension = .23 if attachment == 'rope' else (.15 if attachment == 'parallel-grip' else .085)
        clip = add(center, scale(direction, extension))
        if pattern == 'pullThrough':
            clip = add(center, (0, -.09, -.12))
    line(anchor, clip, '#d6ae82', .013)

    skin = '#be9a85'
    shadow_skin = '#9b7a69'
    upper_focus = {
        'curl', 'hammer', 'reverseCurl', 'pushdown', 'ropePush', 'vPush', 'overhead', 'raise', 'facePull', 'highRow'
    }
    trunk_focus = {'crunch', 'row', 'highRow', 'latPull', 'straightPull', 'shrug'}
    lower_focus = {'hipBack', 'hipIn', 'hipOut', 'diagonal', 'deadlift', 'pullThrough', 'squat', 'kneeDrive', 'kneeCurl', 'kneeExtension'}

    limb(hip, upper, .11, .143, '#a98470', pattern in trunk_focus)
    limb(upper, neck, .105, .055, skin)
    limb(neck, head, .047, .076, skin)
    face = add(head, (0, .012, .032))
    limb(face, add(face, (0, .068, -.009)), .066, .078, skin)
    limb(add(face, (0, .029, .046)), add(face, (0, .018, .075)), .019, .011, skin)
    for i, (start, knee, end) in enumerate(legs):
        shade = shadow_skin if i == 0 else skin
        thigh = pattern in lower_focus and (attachment != 'ankle-cuff' or i == 1)
        limb(start, knee, .085, .047, shade, thigh)
        limb(knee, end, .049, .029, shade)
        limb(end, add(end, (0, -.015, .118)), .028, .038, shade)
    for i, (start, elbow, hand) in enumerate(arms):
        shade = shadow_skin if i == 0 else skin
        limb(start, elbow, .065, .038, shade, pattern in upper_focus)
        limb(elbow, hand, .041, .026, shade, pattern == 'reverseCurl')
        # Mark the grip orientation on rigid bars, while keeping the wrist
        # on the forearm line.
        underhand = 'underhand' in item['variant'] or pattern == 'curl'
        palm_side = .029 if underhand else -.029
        if attachment in {'straight-bar', 'lat-bar', 'v-bar'}:
            palm = add(hand, (0, palm_side, -.012))
            limb(mix(elbow, hand, .86), palm, .027, .030, shade)
            limb(palm, add(hand, (0, -palm_side * .45, .029)), .024, .015, shade)
        else:
            limb(hand, add(hand, (0, -.018, .017)), .033, .031, shade)
    if attachment == 'ankle-cuff':
        limb(clip, add(clip, (0, .04, 0)), .056, .055, '#554344')
    else:
        grip = '#e2c1a0'
        if attachment in {'rope', 'v-bar', 'parallel-grip'} or pattern == 'pullThrough':
            for hand in hands:
                limb(clip, hand, .014, .022, grip)
        else:
            limb(hands[0], hands[1], .026, .026, grip)
            limb(center, clip, .014, .014, grip)
            if attachment == 'lat-bar':
                limb(add(hands[0], (-.15, -.055, 0)), hands[0], .022, .026, grip)
                limb(hands[1], add(hands[1], (.15, -.055, 0)), .026, .022, grip)

    for _, a, b, r1, r2, color, active in sorted(shapes):
        pa, pb = project(a), project(b)
        dx, dy = pb[0] - pa[0], pb[1] - pa[1]
        magnitude = max(1, math.hypot(dx, dy))
        nx, ny = -dy / magnitude * pixels, dx / magnitude * pixels
        canvas.polygon([
            (pa[0] + nx*r1, pa[1] + ny*r1), (pb[0] + nx*r2, pb[1] + ny*r2),
            (pb[0] - nx*r2, pb[1] - ny*r2), (pa[0] - nx*r1, pa[1] - ny*r1),
        ], fill=color, outline='#6d5448')
        disk(a, r1, color)
        disk(b, r2, color)
        if active:
            line(mix(a, b, .19), mix(a, b, .78), '#f88b5d', max(.036, r1*.91))

    return picture


def main():
    source = "import { attachmentExercises } from './cable-attachments.js'; console.log(JSON.stringify(attachmentExercises));"
    exercises = json.loads(subprocess.check_output(
        ['node', '--input-type=module', '-e', source], cwd=ROOT, text=True))
    for item in exercises:
        width, height = SIZE
        sheet = Image.new('RGB', (width * 4, height * 4))
        for index in range(16):
            progress = (1 - math.cos(math.pi * index / 15)) / 2
            frame = render(item, progress, (width * 2, height * 2))
            sheet.paste(frame.resize(SIZE, Image.Resampling.LANCZOS), (index % 4 * width, index // 4 * height))
        path = ROOT / 'previews' / item['id']
        sheet.save(f'{path}-loop.webp', 'WEBP', quality=82, method=5)
        render(item, .68, (640, 480)).save(f'{path}-anatomy.webp', 'WEBP', quality=87, method=5)


if __name__ == '__main__':
    main()
