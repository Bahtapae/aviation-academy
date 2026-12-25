# The bank of the practice test

Sixty slots, one for each thing that the FAA's private pilot test asks about. A practice test takes one question from every
slot, so with five or more questions in each slot a student can take five tests and never see the same question twice.

One file for each topic. In a question:

- `v`: the video that explains it (the lesson is the one that belongs to this video)
- `q`: the question. `d`: lines of data shown under it. `fig`: figures of the FAA's testing supplement (FAA-CT-8080-2H)
- `c`: three answers. The first one is right, unless `a` says another one. `w`: the reason for each answer
- `s`: the FAA text, `e`: the FAA's exact words that carry the answer. `node scripts/build-practice.mjs --check <folder with
  the FAA texts>` looks up every one of them
- `faa`: the number of the question in the FAA's own sample questions (PAR, 8/10/2021), used word for word in the FAA's order.
  The FAA publishes them without answers: the answer was settled with `s` and `e`
- `acs`: the point of FAA-S-ACS-6C, when it is another one than the slot's
