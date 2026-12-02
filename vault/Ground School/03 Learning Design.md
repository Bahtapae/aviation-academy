---
id: DESIGN
title: Learning design — what the research says and what we do about it
checked: 2026-12-01
---

# Learning design

This note explains **why** every lesson is built the way it is. Each rule below is tied to peer-reviewed reviews or meta-analyses. Where the evidence is only about keeping people *engaged*, it says so. Engagement is not the goal; remembering and applying the material months later in a cockpit is.

Back to [[00 Curriculum Map]].

## The one distinction that matters

**Feeling like you're learning ≠ learning.** Performance during study (fluent re-reading, getting questions right right after reading) is a poor predictor of long-term retention. Conditions that make study feel harder — spacing, testing yourself, mixing topics — often produce better long-term learning (Soderstrom & Bjork, 2015). In a physics course, students in active-learning sessions scored higher on tests but *felt* they had learned less than students in polished lectures (Deslauriers et al., 2019).

So this site measures progress by **delayed, independent retrieval**, never by time spent or pages read.

## What the evidence supports

### Evidence about retention (remembering later)

| Finding | Strength | Source |
|---|---|---|
| Practice testing beats restudying. Overall g = 0.61 (118 articles). Largest when the final test is 1–6 days later (g = 0.82). Multiple-choice practice works (g = 0.70). | Strong | Adesope, Trevisan & Sundararajan, 2017 |
| Practice testing and distributed practice are the two "high utility" techniques among ten reviewed; highlighting and rereading are "low utility." | Strong | Dunlosky et al., 2013 |
| Spacing retrieval practice beats massing it, g = 0.74 (29 studies). Expanding vs. evenly spaced intervals made almost no difference (g = 0.034). | Strong | Latimier, Peyre & Ramus, 2021 |
| The best gap between study sessions depends on how long you need to remember: ~20–40% of the delay for a 1-week test, ~5–10% for a 1-year delay. | Strong (lab) | Cepeda et al., 2008 |
| Relearning missed items to a correct answer, across several spaced sessions ("successive relearning"), produced durable retention in real courses. | Moderate–strong | Rawson, Dunlosky & Sciartelli, 2013 |

### Evidence about application (using it in a new situation)

| Finding | Strength | Source |
|---|---|---|
| Testing produces learning that transfers to new questions, d = 0.40. Transfer is more likely with elaborated feedback and when initial performance is good. | Moderate–strong | Pan & Rickard, 2018 |
| Studying worked examples beats solving problems from scratch for novices, g = 0.48 (55 studies, math). | Moderate–strong | Barbieri et al., 2023 |
| Worked examples help novices but can hurt more advanced learners ("expertise reversal"), so guidance should fade as skill grows. | Moderate | Kalyuga, 2007; Renkl & Atkinson, 2003 |
| Mixing topics (interleaving) helps, g = 0.42 — most when categories look alike and must be told apart (g = 0.67 for paintings). It **hurt** for word-type memorization (g = −0.39). | Moderate | Brunmair & Richter, 2019 |
| Feedback helps, d = 0.48, and it helps more the more information it carries (high-information feedback d = 0.99; simple rewards/punishments d = 0.24). | Strong | Wisniewski, Zierer & Hattie, 2020 |
| After multiple-choice practice, feedback reduces the chance of later "remembering" a wrong option as true. | Moderate | Butler & Roediger, 2008 |

### Evidence about diagrams and layout

| Finding | Strength | Source |
|---|---|---|
| 11 multimedia principles had positive effects. Largest: putting words next to the picture they describe (spatial/temporal contiguity) and signaling what matters. Coherence (cutting extraneous material) and segmenting were also robust. Good design mattered more for complex material. | Strong (review of 29 reviews, 1,189 studies) | Noetel et al., 2022 |
| Interesting-but-irrelevant "seductive details" reduce learning (small–medium effect on retention, medium on transfer). | Moderate | Rey, 2012 |

### Evidence about attention and engagement

| Finding | Strength | What it supports |
|---|---|---|
| Short quizzes inserted into a 21-minute online lecture halved self-reported mind wandering (19% vs. 39–41%), increased note-taking, and raised final test scores (90% vs. 68–76%). | Moderate (2 experiments, n = 80) | **Both** engagement and learning — Szpunar, Khan & Schacter, 2013 |
| The "10–15 minute attention span" claim is not supported by primary data; attention varies more between teachers than by clock time. | Review of the literature | **Against** a universal attention span — Bradbury, 2016; see also Wilson & Korn, 2007 |
| Asking a question *before* teaching ("prequestions") can improve learning of that material. | Moderate, depends on conditions | Pan & Carpenter, 2023 |
| Gamification has a small positive effect on test performance (g = 0.49, stable), but effects on motivation (g = 0.36) and behavior (g = 0.25) were **not** robust in high-rigor studies. | Moderate, mixed | Sailer & Homner, 2020 |

**What we do not claim:** there is no universal human attention span in minutes. Claims like "8 seconds" or "10 minutes" are not supported by the research above. Attention depends on the task, the material, and how the learner is engaged.

## Design decisions this site follows

Each decision names the evidence behind it.

1. **Every lesson starts with a real pilot decision.** The learner commits to a prediction before being taught (unscored). This frames why the content matters and acts as a prequestion. *(Pan & Carpenter, 2023)*
2. **Lessons are cut into short segments, each ending in a question.** No segment is a wall of text, and you can't scroll past the question to the next segment. *(Szpunar et al., 2013; segmenting in Noetel et al., 2022)*
3. **Worked example → completion problem → independent scenario.** First a fully solved example with the reason for each step, then a problem where you finish the last steps, then a scenario on your own. *(Barbieri et al., 2023; Renkl & Atkinson, 2003)*
4. **A "skip to scenario" option for people who already know it.** Forcing an expert through worked examples wastes time and can hurt. *(Kalyuga, 2007)*
5. **Feedback explains the trap, not just the answer.** After every answer you see why the right answer is right *and* why the option you chose was tempting and wrong. *(Wisniewski et al., 2020; Butler & Roediger, 2008)*
6. **A wrong answer links straight to the concept you missed.** Every question is tagged with one concept. Miss it → open that concept note → try a *different* question on the same concept. *(Pan & Rickard, 2018: varied retrieval and elaborated feedback support transfer)*
7. **Missed concepts come back on a schedule.** Same session at the end of the lesson, then 1 day, 3, 7, 16, and 35 days. A missed item in a review session returns until you get it right once. Since expanding vs. even spacing barely matters, the schedule is designed for fewer total reviews, not for precision. *(Latimier et al., 2021; Cepeda et al., 2008; Rawson et al., 2013)*
8. **"Not sure" is a first-class answer.** Correct-but-unsure is treated as shaky and comes back sooner. A confident wrong answer is flagged as the most valuable thing to fix.
9. **Progress shows two different numbers.** *Studied* = you finished the lesson. *Demonstrated* = you answered that concept correctly, confidently, on a review at least ~a day later. Only *Demonstrated* counts as knowing it. *(Soderstrom & Bjork, 2015)*
10. **Review sessions mix topics.** Interleaving is used most where concepts are easy to confuse (airspace classes, cloud types, V-speeds), and not for pure memorization. *(Brunmair & Richter, 2019)*
11. **Diagrams only when they teach.** Labels sit on the diagram itself, the important part is highlighted, and there are no decorative images or fun-fact sidebars. *(Noetel et al., 2022; Rey, 2012)*
12. **No points, streaks, or leaderboards for now.** The motivational benefit isn't robust. Real progress toward a license is the motivation. Revisit if testing with real users says otherwise. *(Sailer & Homner, 2020)*
13. **Lessons are about 10–15 minutes, with exact resume.** This is a practical choice for fitting study into a day, **not** a claim about attention span. *(Bradbury, 2016)*

## References

- Adesope, O. O., Trevisan, D. A., & Sundararajan, N. (2017). Rethinking the use of tests: A meta-analysis of practice testing. *Review of Educational Research, 87*(3), 659–701. https://doi.org/10.3102/0034654316689306
- Barbieri, C. A., Miller-Cotto, D., Clerjuste, S. N., & Chawla, K. (2023). A meta-analysis of the worked examples effect on mathematics performance. *Educational Psychology Review, 35*, 11. https://doi.org/10.1007/s10648-023-09745-1
- Bradbury, N. A. (2016). Attention span during lectures: 8 seconds, 10 minutes, or more? *Advances in Physiology Education, 40*(4), 509–513. https://doi.org/10.1152/advan.00109.2016
- Brunmair, M., & Richter, T. (2019). Similarity matters: A meta-analysis of interleaved learning and its moderators. *Psychological Bulletin, 145*(11), 1029–1052. https://doi.org/10.1037/bul0000209
- Butler, A. C., & Roediger, H. L. (2008). Feedback enhances the positive effects and reduces the negative effects of multiple-choice testing. *Memory & Cognition, 36*(3), 604–616. https://doi.org/10.3758/MC.36.3.604
- Cepeda, N. J., Vul, E., Rohrer, D., Wixted, J. T., & Pashler, H. (2008). Spacing effects in learning: A temporal ridgeline of optimal retention. *Psychological Science, 19*(11), 1095–1102. https://doi.org/10.1111/j.1467-9280.2008.02209.x
- Deslauriers, L., McCarty, L. S., Miller, K., Callaghan, K., & Kestin, G. (2019). Measuring actual learning versus feeling of learning in response to being actively engaged in the classroom. *PNAS, 116*(39), 19251–19257. https://doi.org/10.1073/pnas.1821936116
- Dunlosky, J., Rawson, K. A., Marsh, E. J., Nathan, M. J., & Willingham, D. T. (2013). Improving students' learning with effective learning techniques. *Psychological Science in the Public Interest, 14*(1), 4–58. https://doi.org/10.1177/1529100612453266
- Kalyuga, S. (2007). Expertise reversal effect and its implications for learner-tailored instruction. *Educational Psychology Review, 19*, 509–539. https://doi.org/10.1007/s10648-007-9054-3
- Latimier, A., Peyre, H., & Ramus, F. (2021). A meta-analytic review of the benefit of spacing out retrieval practice episodes on retention. *Educational Psychology Review, 33*, 959–987. https://doi.org/10.1007/s10648-020-09572-8
- Noetel, M., Griffith, S., Delaney, O., Harris, N. R., Sanders, T., Parker, P., del Pozo Cruz, B., & Lonsdale, C. (2022). Multimedia design for learning: An overview of reviews with meta-meta-analysis. *Review of Educational Research, 92*(3), 413–454. https://doi.org/10.3102/00346543211052329
- Pan, S. C., & Carpenter, S. K. (2023). Prequestioning and pretesting effects: A review of empirical research, theoretical perspectives, and implications for educational practice. *Educational Psychology Review, 35*, 97. https://doi.org/10.1007/s10648-023-09814-5
- Pan, S. C., & Rickard, T. C. (2018). Transfer of test-enhanced learning: Meta-analytic review and synthesis. *Psychological Bulletin, 144*(7), 710–756. https://doi.org/10.1037/bul0000151
- Rawson, K. A., Dunlosky, J., & Sciartelli, S. M. (2013). The power of successive relearning: Improving performance on course exams and long-term retention. *Educational Psychology Review, 25*(4), 523–548. https://doi.org/10.1007/s10648-013-9240-4
- Renkl, A., & Atkinson, R. K. (2003). Structuring the transition from example study to problem solving in cognitive skill acquisition: A cognitive load perspective. *Educational Psychologist, 38*(1), 15–22. https://doi.org/10.1207/S15326985EP3801_3
- Rey, G. D. (2012). A review of research and a meta-analysis of the seductive detail effect. *Educational Research Review, 7*(3), 216–237. https://doi.org/10.1016/j.edurev.2012.05.003
- Sailer, M., & Homner, L. (2020). The gamification of learning: A meta-analysis. *Educational Psychology Review, 32*, 77–112. https://doi.org/10.1007/s10648-019-09498-w
- Soderstrom, N. C., & Bjork, R. A. (2015). Learning versus performance: An integrative review. *Perspectives on Psychological Science, 10*(2), 176–199. https://doi.org/10.1177/1745691615569000
- Szpunar, K. K., Khan, N. Y., & Schacter, D. L. (2013). Interpolated memory tests reduce mind wandering and improve learning of online lectures. *PNAS, 110*(16), 6313–6317. https://doi.org/10.1073/pnas.1221764110
- Wilson, K., & Korn, J. H. (2007). Attention during lectures: Beyond ten minutes. *Teaching of Psychology, 34*(2), 85–89. https://doi.org/10.1080/00986280701291291
- Wisniewski, B., Zierer, K., & Hattie, J. (2020). The power of feedback revisited: A meta-analysis of educational feedback research. *Frontiers in Psychology, 10*, 3087. https://doi.org/10.3389/fpsyg.2019.03087

*Sources checked 2026-12-01. Effect sizes are as reported in each paper's abstract.*
