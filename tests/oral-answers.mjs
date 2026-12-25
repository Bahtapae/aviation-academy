// Does the oral exam find the points in an answer that a student gives in other words than ours (assets/ready/hear.js)?
// Every line: an answer, and for each point of the question 1 when it is really in it. Words only, so it will never be
// perfect; the student can change every tick. Fails below 90 percent found or above 5 percent ticked by mistake.
//   node tests/oral-answers.mjs
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), src = fs.readFileSync(path.join(ROOT, 'assets/ready/hear.js'), 'utf8');
const { hits } = await import(`data:text/javascript;base64,${Buffer.from(src).toString('base64')}`), Q = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/practice/oral.json'), 'utf8')).q;
const A = {
  oa1:['Um so I need my license and like a drivers license and my medical. And I must have flown three times in the last three months to take somebody.', '11101'],
  oa5:['If I am sick or I have a cold then I should not fly. Also if I take some pills that make me sleepy.', '110'],
  ob2:['I look in the tank with a stick to see how much there is. Then I take a sample and look if there is water in it, because the engine would quit.', '1011'],
  ob6:['I would put the nose down a bit so that I go faster and pull the throttle back. If it stays hot I go back to the airport and land.', '11001'],
  oc3:['You use too much rudder to get the nose around and you pull, and then the plane stalls and spins and you are too low. Just go around.', '1111'],
  oc7:['Near the runway there is less drag. If you come in too fast you will float down the runway.', '1010'],
  od4:['I look in the POH, in the performance chart. I need the temperature and the pressure altitude and how heavy we are. Then I add fifty percent to be safe.', '110001'],
  oe1:['I call one eight hundred W X brief or look at the website for a briefing. I look for thunderstorms and icing, then METARs and TAFs and the winds.', '111100'],
  oe5:['When the temperature is almost the same as the dew point and there is no wind and no clouds in the night.', '11100'],
  of2:['Taxi to runway one eight via Alpha, hold short runway two seven, Skyhawk one two three four five. And then I stop at the line.', '1110'],
  of6:['Wake turbulence. It goes down behind the big plane, so I stay higher and I land further down the runway than it did.', '11110'],
  og3:['No because he did not say my tail number, so I am not talking to them yet. I stay outside and wait.', '11101'],
  og7:['It is an interception. I rock my wings too and I follow him, and I go to the emergency frequency one twenty one point five.', '11100'],
  oh4:['Keep flying. I look out of the window for roads and lakes and find them on my sectional. And I can call ATC and ask for help.', '11001'],
  oi1:['I use I M SAFE. Illness, medication, stress, alcohol, fatigue and emotion. If something is wrong I do not go.', '111111'],
  oi5:['I show them the seat belt and how to get out of the door in an emergency, and I say do not touch anything.', '11010'],
  oa3:['I tell them thanks but I have to pay a quarter of it myself. I can split gas and the rental with them.', '011'],
  oa7:['First I look after my passenger and call 911. This counts as an accident so I have to call the NTSB right away and nobody should touch the airplane.', '11110'],
  ob4:['The altimeter freezes. The VSI shows nothing, it stays at zero. I can open the alternate air source.', '1101'],
  oc1:['When the wing goes over the critical angle the air does not stick to it anymore and you lose lift. It can happen at whatever speed.', '1110'],
  oc5:['It is the speed where the wing would stall first and not break. When there is turbulence you should go below that speed.', '1100'],
  od2:['If it is aft the airplane gets hard to control and you might not get out of a stall. If it is forward you cannot get the nose up for landing.', '0110'],
  od6:['It is around ten knots. Then I check what the book says for max crosswind and what I am comfortable with. If not I go somewhere else.', '10111'],
  oe3:['Moisture, unstable air and something that pushes it up. I stay twenty miles away.', '11110'],
  oe7:['I make a one eighty and go back to where it was good. I do not go down to stay under the clouds.', '10100'],
  of4:['Ten miles out I make a call on CTAF. I listen to the AWOS for the wind. Then I enter on a forty five into the downwind and make left turns.', '110110'],
  og1:['Three miles and five hundred below, one thousand above, two thousand horizontal.', '11110'],
  og5:['If it is head on we both go right. If he comes from the right I let him go first. When I pass someone I go around on the right side.', '11100'],
  oh2:['I add or subtract the wind correction. Then the variation, east is least and west is best. Then I look at the little card on the compass.', '11110'],
  oh6:['I look for the closest one on the map and turn there right now. Then I figure out how long it takes and if I have enough fuel. I tell ATC.', '11101'],
  oi3:['Pitch for best glide. Pick a field. Try to restart, check the fuel selector. Then mayday mayday on one two one five.', '11110'],
  oi7:['Your eyes need half an hour to adapt. You need a flashlight. You need more fuel, forty five minutes. And I must have done three night landings to take people.', '100011'],
  oa2:['There is this word ARROW. Airworthiness, registration, operating handbook, weight and balance. And the annual must be done in the last year, and the transponder every two years.', '1111101'],
  oa6:['I can do small stuff like changing the oil or a tire. I write it in the logbook with the date and I sign it with my certificate number.', '1111'],
  ob1:['That is carb ice. I pull the carb heat all the way. At first it runs rough and then it gets better. I leave it on.', '10111'],
  ob3:['The engine still runs because of the magnetos. The rest is on battery now and it will be empty soon. I turn off all the stuff and go to the nearest airport.', '11011'],
  ob7:['It is for safety, if one breaks the other one still works. Also it burns better. When I turn one off the RPM should go down a bit.', '11010'],
  oc2:['Push the nose down, full power, level the wings and use the rudder and not the ailerons. Then climb away.', '11111'],
  oc4:['You stall and one wing drops because of too much rudder. For recovery PARE: power idle, ailerons neutral, rudder opposite, elevator forward.', '11111'],
  od3:['It is the altitude the airplane thinks it is at. On a hot day high up the air is thin so the engine has less power and I need much more runway.', '01110'],
  od7:['I need enough to get to my destination plus thirty minutes in the day or forty five at night. I like to have an hour.', '11101'],
  oe4:['I clean it off completely before I fly, because even a little frost kills the lift and the airplane can stall earlier.', '10111'],
  of1:['I stop and call ground and tell them I am lost, and ask for progressive taxi instructions.', '11100'],
  of5:['I squawk seven six zero zero. Then I watch from outside how the others land, and I enter the pattern and look for light signals from the tower. Steady green is okay to land.', '011110'],
  of7:['That is a PAPI. I am a bit low, so I add some power until I see two red and two white.', '11110'],
  og2:['For D I have to talk to the tower. For C also, and I need a transponder. For B they have to say cleared into Bravo.', '11110'],
  og6:['A thousand feet over the highest building within two thousand feet. And in the country five hundred. And if the engine quits I must be able to land somewhere.', '11101'],
  oh5:['I climb and stay calm. Then I call ATC for help or use one twenty one five. I check my fuel.', '11010'],
  oh7:['If I do not show up they come looking for me. I open it by radio after takeoff and I have to close it when I land, or they start searching after half an hour.', '101110'],
  oi2:['Get there itis. I stick to my personal minimums. If the weather is not good enough we take the car.', '11010'],
  oi4:['Lower the nose and land straight ahead. Never turn back to the runway because you would stall.', '11110'],
  oi6:['It is hypoxia, he feels great but it is dangerous. I go down right away and give him oxygen.', '11110'],
};
let said = 0, found = 0, not = 0, wrong = 0;
for (const [id, [text, truth]] of Object.entries(A)) {
  const q = Q.find((x) => x.id === id), r = hits(text, q.p); if (truth.length !== q.p.length) throw Error(`${id}: ${q.p.length} points`);
  q.p.forEach((p, i) => { if (truth[i] === '1') { said++; if (r[i]) found++; else console.log(`${id} missed: ${p.t}`); } else { not++; if (r[i]) { wrong++; console.log(`${id} ticked by mistake: ${p.t}`); } } });
}
console.log(`${Object.keys(A).length} answers: ${found} of ${said} points found, ${wrong} of ${not} ticked by mistake`); process.exit(found / said < .9 || wrong / not > .05 ? 1 : 0);
