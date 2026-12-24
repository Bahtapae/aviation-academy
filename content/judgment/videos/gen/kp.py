"""Writes KEY-POINTS.md for each part of the Section 10 pilot judgment videos: python3 kp.py [01-start ...]. The words live here, so that
the seventeen pages keep one form; the list of videos comes from the video.json files. With --check DIR (a folder with the FAA texts as
.txt files), every phrase in "double quotes" is looked up in those texts, and a phrase that is not there is reported."""
import glob, json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
HEAD = '''# Section 10 videos, part {n} key points: {title}

**Pending CFI review.** Checked against the FAA sources below on Dec 24, 2026: Pilot's Handbook of Aeronautical Knowledge
(PHAK, FAA-H-8083-25C), Risk Management Handbook (RMH, FAA-H-8083-2A){more}, and the Private Pilot ACS FAA-S-ACS-6C (Nov 2023),
the risk management part of every task and the human factors task (Area I, Task H).

{covers} The people, airports, weather reports and flights are made up (Section 10's own).

## Terms

| Term | Plain words first | FAA wording and source |
|---|---|---|
{terms}

## Must know

{must}

## Videos

| ID | Type | Title |
|---|---|---|
{videos}

Every picture is drawn frame by frame from Section 10's own 3D people, rooms and airports, Section 9's land and the site's Cessna
(walkaround/src/plan/demo/jdstage.js, jdfolk.js, jdthings.js, jdcards.js, nvworld.js), with no AI footage. The voices are computer
voices. A number appears on screen only as a voice says it, except in the "your turn" quizzes.
'''
P = {
 '01-start': dict(more=', 14 CFR 91.3 (eCFR)', covers='Where accidents really begin: with people, not with metal. Who decides in the airplane, what a hazard is, what a risk is, and how small things become a chain.', terms=[
   ('Aeronautical decision-making (ADM)', 'Good judgment, made into steps that you can learn', '"a systematic approach to the mental process used by pilots to consistently determine the best course of action in response to a given set of circumstances." PHAK 2-1'),
   ('Pilot in command (PIC)', 'The pilot who has the last word', '"directly responsible for, and is the final authority as to, the operation of that aircraft." 14 CFR 91.3(a)'),
   ('Hazard', 'Something real that can hurt you', '"A present condition, event, object, or circumstance that could lead to or contribute to an unplanned or undesired event, such as an accident." RMH, glossary'),
   ('Risk', 'How likely it hurts you, and how badly', 'RMH 3-1, PHAK 2-4'),
   ('Error chain', 'Small things, one after the other, until something happens', '"a series of events and the resultant decisions" PHAK 2-12')], must=[
   'About 80 percent of all aviation accidents have to do with human factors. PHAK 2-2.',
   'Judgment can be learned. PHAK 2-3.',
   'The same hazard is a different risk for a different pilot. PHAK 2-4.',
   'An accident is seldom one big mistake. Take one link out, and the chain is broken. PHAK 2-12.',
   'The easiest place to break it is before the flight. PHAK 2-13.']),
 '02-risk': dict(more='', covers='How to measure a risk with two questions and a table, three ways the table can fool you, four ways to make a risk smaller (TEAM), and the four boxes where risks are found (PAVE).', terms=[
   ('Likelihood', 'How likely: probable, occasional, remote, improbable', 'RMH 4-1'),
   ('Severity', 'How bad: catastrophic, critical, marginal, negligible', 'RMH 4-1'),
   ('Risk assessment matrix', 'The table where both meet: high (red), serious (yellow), medium (green), low (white)', 'RMH 4-2, PHAK 2-6'),
   ('Mitigate', 'Make a risk smaller', 'RMH 5-1'),
   ('TEAM', 'Transfer, Eliminate, Accept, Mitigate', 'PHAK 2-16'),
   ('PAVE', 'Pilot, Aircraft, enVironment, External pressures', 'PHAK 2-8, RMH 3-4')], must=[
   'High and serious mean no go, unless you make the risk smaller. RMH 4-2.',
   'Not sure between two words? Take the worse one. RMH 4-2.',
   'Do not bend the table because you want to go, and look again right before the flight. RMH 4-2.',
   'External pressure is the most important box, because it makes a pilot forget the others. PHAK 2-10.',
   'The marks for the examples are the ones of the FAA where it gives them (thunderstorm, short runway); the others are our own examples. Pending CFI review.']),
 '03-fit': dict(more=', Aeronautical Information Manual (AIM) 8-1, 14 CFR 61.53 and 91.17 (eCFR)', covers='The pilot is part of the airplane check: six questions with the word IMSAFE, medicine and alcohol, tiredness, stress and feelings, a cold, food, water and diving.', terms=[
   ('IMSAFE', 'Illness, Medication, Stress, Alcohol, Fatigue, Emotion', 'PHAK 2-8, RMH 3-5'),
   ('Aviation medical examiner (AME)', 'A doctor for pilots', 'PHAK 17-18'),
   ('Fatigue', 'Being tired; the pilot often does not notice it', '"it may not be apparent to a pilot until serious errors are made." AIM 8-1-1'),
   ('Ear block', 'With a cold, the air in the ear cannot get in or out', 'AIM 8-1-2, PHAK 17-6'),
   ('Bottle to throttle', 'The time between the last drink and the flight', '"an excellent rule is to allow at least 12 to 24 hours" AIM 8-1-1')], must=[
   'The law: 8 hours after any alcohol, less than 0.04 percent, and never under the influence. 14 CFR 91.17.',
   '"The safest rule is not to fly as a crewmember while taking any medication, unless approved to do so by the FAA." AIM 8-1-1.',
   'A new medicine: at least 48 hours after the first dose. A medicine with side effects: five times the time between two doses. PHAK 17-18.',
   'Only sleep helps against being tired. PHAK 17-12.',
   'With a cold, stay on the ground. AIM 8-1-2.',
   'After diving: 12 or 24 hours. AIM 8-1-2. The videos give the short form (at least 12, better 24); the exact rule depends on the dive and the altitude.']),
 '04-minimums': dict(more=', 14 CFR 61.57 and 91.155 (eCFR)', covers='Personal minimums: numbers that a pilot writes down at home, compares on the day of the flight, and never moves because of one flight.', terms=[
   ('Personal minimums', 'Your own limits, stricter than the law', '"personal minimums that are more restrictive than the regulatory requirements." RMH 2-1'),
   ('Current', 'The law is satisfied: 3 takeoffs and landings in 90 days with passengers', '14 CFR 61.57(a)'),
   ('Proficient', 'You can really do it well, today', 'RMH 3-5'),
   ('Safety margin', 'The space between your line and the line of the law', 'RMH 2-5')], must=[
   'Legal is not the same as safe for you. RMH 2-1.',
   'Your numbers come from what you really flew in the last 12 months. RMH 2-2.',
   'Tired or out of practice: 500 feet more ceiling. A strange airport: 500 feet more runway. Pressure: 5 knots less wind. RMH 2-5.',
   'Never change a number for one flight, change one number at a time, and talk to an instructor first. RMH 2-5.',
   'One number on the wrong side is enough. The numbers in the videos are examples (RMH 2-3, 2-4): make your own with an instructor.']),
}


def write(f):
    d = P[f]; n = int(f[:2]); vids = [json.load(open(f'{ROOT}/{f}/v{k}/video.json')) for k in range(1, 6)]
    t = TITLES[f]
    s = HEAD.format(n=n, title=t, more=d['more'], covers=d['covers'], terms='\n'.join(f'| {a} | {b} | {c} |' for a, b, c in d['terms']),
                    must='\n'.join('- ' + m for m in d['must']), videos='\n'.join(f"| {v['id']} | {v['type']} | {v['title']} |" for v in vids))
    open(f'{ROOT}/{f}/KEY-POINTS.md', 'w').write(s); return s


def titles():
    src = open(f'{ROOT}/index.py').read(); out = {}
    for f in P:
        m = re.search(r"['\"]%s['\"].*?['\"]([^'\"]{6,})['\"]" % re.escape(f), src, re.S); out[f] = m[1] if m else f
    return out


if __name__ == '__main__':
    a = sys.argv[1:]; TITLES = titles(); src = ''
    if '--check' in a:
        i = a.index('--check'); flat = lambda t: re.sub(r'[\s\u00ad]+', ' ', t.replace('’', "'").replace('“', '"').replace('”', '"').replace('—', '-').replace('–', '-')).lower().replace('- ', '').replace('-', ''); src = ' '.join(flat(open(q, errors='ignore').read()) for q in glob.glob(a[i + 1] + '/*.txt')); a = a[:i] + a[i + 2:]
    for f in (a or P):
        s = write(f); bad = []
        if src:
            for q in re.findall(r'"([^"]{12,})"', s.split('## Videos')[0]):
                if flat(q).rstrip('. ') not in src: bad.append(q)
        print(f, 'written', f'{len(bad)} quotes not found: {bad}' if bad else '')
