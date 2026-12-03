// The lessons the guided flight can run. The page opens the first one, or the one named in the address:
// flight/?lesson=<id>. To give another section its own flight, add its lesson file here.
import judgment from './judgment.js';

export const LESSONS = [judgment];
export const pickLesson = (id) => LESSONS.find((l) => l.id === id) || LESSONS[0];
