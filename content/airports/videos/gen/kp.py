"""Writes KEY-POINTS.md for each part of the Section 7 radio videos: python3 kp.py [01-radio ...]. The words live here, so
that the ten pages keep one form; the list of videos comes from the video.json files."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
HEAD = '''# Section 7 videos, part {n} key points: {title}

**Pending CFI review.** Checked against the FAA sources below on Dec 22, 2026: Aeronautical Information Manual (AIM, faa.gov
online edition), the Pilot/Controller Glossary (P/CG){more}, and the Private Pilot ACS FAA-S-ACS-6C (Nov 2023), Area III.

{covers} Aviationary Field (KXYZ), Cedar Flats (KXYW), their frequencies and every call sign are fictional.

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

Every picture is drawn frame by frame from Section 7's own 3D airports and Cessna (walkaround/src/plan/demo/rxf.js), with no AI
footage. The voices are computer voices. A number appears on screen only as a voice says it, except in the "your turn" quizzes.
'''
P = {}
P['01-radio'] = dict(title='How an airplane radio works', more='', covers='For someone who has never heard an airplane radio: what it is for, one voice at a time, frequencies, the knobs, and how to sound clear.', terms=[
    ('Transmit', 'Hold the button and talk', 'You talk or you listen, never both. "Listen before you transmit." AIM 4-2-2a'),
    ('Blocked', 'Two people talked at once', '"a radio transmission has been distorted or interrupted due to multiple simultaneous radio transmissions." P/CG, BLOCKED'),
    ('Stuck mike', 'The talk button is stuck down', '"make sure that your microphone is not stuck in the transmit position ... commonly referred to as a \'stuck mike\'." AIM 4-2-2e'),
    ('Frequency', 'The channel: who hears you', 'Said digit by digit with "point". AIM 4-2-8'),
    ('Active and standby', 'In use now, and waiting', 'How the radio in this Cessna is built. Yours may differ: VERIFY with your airplane\'s manual.'),
    ('Line of sight', 'Radio waves go straight: hills block them', '"higher altitudes increase the range of VHF \'line of sight\' communications." AIM 4-2-2f')], must=[
    'The most important thing on the radio is understanding: they know what you want, and you know what they want. AIM 4-2-1.',
    'When the standard words are not enough, "use whatever words are necessary to get your message across." AIM 4-2-1.',
    'Listen first. If someone is talking, or an answer is still to come, wait. AIM 4-2-2a.',
    'Think before you press. Write a long message down first. AIM 4-2-2b.',
    'Microphone very close to your lips; press, wait a moment, then speak in a normal voice. AIM 4-2-2c.',
    'After a call, wait a few seconds before you call again. AIM 4-2-2d.',
    'Nobody answers? Check the volume, the frequency and the button, and whether you are too low or too far away. AIM 4-2-2e and f.',
    'Fly the airplane first, then know where you are, then talk. FAA Safety Briefing, Fly the Aircraft First.',
    'On the checkride: PA.III.A, Communications, Light Signals, and Runway Lighting Systems.'])
P['02-language'] = dict(title='The language pilots speak', more='', covers='The alphabet, the numbers, the wind and other numbers with a job, call signs, and the short words with one exact meaning.', terms=[
    ('Phonetic alphabet', 'A word for every letter', 'AIM 4-2-7. The manual spells the first one "Alfa"; Study and these videos write "Alpha".'),
    ('Niner', 'Nine, said so that it cannot be missed', 'AIM 4-2-8'),
    ('Call sign', 'Your airplane\'s name', '"state the aircraft type, model or manufacturer\'s name, followed by the digits/letters of the registration number." AIM 4-2-4'),
    ('Roger', 'I got all of your message', '"I have received all of your last transmission. It should not be used to answer a question requiring a yes or a no answer." P/CG'),
    ('Affirmative, negative', 'Yes, no', '"Yes." and "\'No,\' or \'permission not granted,\' or \'that is not correct.\'" P/CG'),
    ('Wilco', 'I will do it', '"I have received your message, understand it, and will comply with it." P/CG'),
    ('Unable', 'I cannot do that', '"inability to comply with a specific instruction, request, or clearance." P/CG'),
    ('Stand by', 'Wait', '"\'Stand by\' is not an approval or denial." P/CG'),
    ('Go ahead', 'Talk now', '"Proceed with your message. Not to be used for any other purpose." P/CG'),
    ('Say again, verify, correction', 'Repeat; confirm; I said it wrong', 'P/CG, SAY AGAIN, VERIFY, CORRECTION')], must=[
    'Numbers are said one digit at a time; round hundreds and thousands are said as such up to 9,900. AIM 4-2-8.',
    'Altitudes: "one zero thousand five hundred". AIM 4-2-9.',
    'Headings and wind directions always have three digits. AIM 4-2-10.',
    'The wind is given as where it comes FROM, then the speed in knots. A runway number is the direction it points to, in tens of degrees. AIM 4-2-10, 2-3-3.',
    'An altimeter setting is four digits without "point". AIM 4-2-8 and the examples in 4-1-13.',
    'Use your whole call sign on the first call. The controller may shorten it to the last three; only then may you. AIM 4-2-4.',
    'Similar call signs are dangerous: say all of it, every time. AIM 4-2-4.',
    'Roger never means yes, and go ahead never means move. P/CG.'])
P['03-call'] = dict(title='Building a call', more=', 14 CFR 91.123', covers='The four parts of a call, saying where you are, listening for your name, reading back, and one whole conversation.', terms=[
    ('Initial contact', 'The first call to someone new', '"the first radio call you make to a given facility or the first call to a different controller." AIM 4-2-3'),
    ('Position', 'Where you are', '"When operating on an airport surface, state your position." AIM 4-2-3'),
    ('Readback', 'Saying it back', '"READ BACK: Repeat my message back to me." P/CG'),
    ('Student pilot', 'Two words that get you help', 'Student pilots should say so on the first call to each facility. AIM 4-2-4')], must=[
    'Every first call: who you are calling, who you are, where you are, what you want. AIM 4-2-3.',
    'In the air, where you are means how far, which way from the airport, and how high.',
    'North of the airport is where you ARE, not where you are flying to.',
    'A taxi instruction has three things to catch: the runway, the route, and where to hold short. AIM 4-3-18.',
    'Always read back the runway assignment, any clearance to enter a runway, and any instruction to hold short or line up and wait. AIM 4-3-18.',
    'In the air, read back altitudes, headings (vectors) and runway assignments. AIM 4-4-7.',
    'Put your call sign in every readback, and keep listening: the controller may correct you. AIM 4-4-7.',
    'Not sure? Never guess: ask. 14 CFR 91.123(a), AIM 4-4-1.'])
P['04-who'] = dict(title='Who you talk to', more=', the FAA Chart Users\' Guide (July 9, 2026)', covers='Ground, Tower, Departure, Approach, Center, Flight Service and UNICOM; the ATIS and AWOS recordings; finding frequencies; changing from one person to the next.', terms=[
    ('Ground, Tower', 'The taxiways; the runways and the sky close by', 'AIM 4-1-2, 4-3-14'),
    ('Approach, Departure', 'The sky around big airports, on radar', 'AIM 4-1-18, 4-2-6'),
    ('Center', 'The long way in between', '"principally during the en route phase of flight." AIM 4-1-1'),
    ('ATIS', 'The airport\'s recording', '"the continuous broadcast of recorded noncontrol information in selected high activity terminal areas." AIM 4-1-13'),
    ('AWOS, ASOS', 'A machine that reads the weather', 'AIM 4-3-27'),
    ('CTAF', 'One channel that all pilots share where no tower is open', '"a frequency designated for the purpose of carrying out airport advisory practices while operating to or from an airport without an operating control tower." AIM 4-1-9'),
    ('UNICOM', 'Often the front desk of a small airport', 'A nongovernment station that may give airport information. P/CG, AIM 4-1-9'),
    ('Flight Service', 'Weather, flight plans, help when lost', '"pilot briefings, flight plan processing, en route flight advisories, search and rescue services, and assistance to lost aircraft." AIM 4-1-3'),
    ('Contact', 'Go there and talk', '"Establish communication with (followed by the name of the facility and, if appropriate, the frequency to be used)." P/CG'),
    ('Monitor', 'Go there and only listen', '"listen on a specific frequency and stand by for instructions. Under normal circumstances do not establish communications." P/CG')], must=[
    'Listen to ATIS before the first call, and say its letter on the first call. Never say "have numbers" instead of the letter. AIM 4-1-13.',
    'From ATIS, write down the letter, the wind, the altimeter setting and the runway.',
    'AWOS and ASOS have no letter and never name a runway.',
    'Find frequencies in the Chart Supplement and on the chart. Blue airport: tower. Magenta: no tower. The C in a circle marks the CTAF; a star means that the tower is part time. Chart Users\' Guide p. 15.',
    'When the tower is closed, its frequency is usually the CTAF: look in the Chart Supplement. AC 90-66C, AIM 4-1-9.',
    'Changing frequency: say it back, swap, listen, call. AIM 4-2-3.',
    '"Contact" means talk. "Monitor" means listen and wait. P/CG.',
    '"Contact Ground, point seven" means 121.7. AIM 4-3-14.',
    'Flight Service and UNICOM never clear you to land, take off or cross a runway.'])


def write(m):
    d = P[m]; n = int(m[:2]); vids = [json.load(open(f'{ROOT}/{m}/v{k}/video.json')) for k in range(1, 6)]
    open(f'{ROOT}/{m}/KEY-POINTS.md', 'w').write(HEAD.format(n=n, title=d['title'], more=d['more'], covers=d['covers'], terms='\n'.join('| ' + ' | '.join(t) + ' |' for t in d['terms']),
        must='\n'.join(f'{i + 1}. {x}' for i, x in enumerate(d['must'])), videos='\n'.join(f"| {v['id']} | {v['type']} | {v['title']} |" for v in vids))); print('wrote', m)


if __name__ == '__main__':
    for m in sys.argv[1:] or P: write(m)
