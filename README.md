# Nebraska volleyball, rally by rally

An unofficial, fan-built analysis of Nebraska volleyball's official box scores and play-by-play.
Not affiliated with the University of Nebraska-Lincoln or Nebraska Athletics.

Built by one fan with help from an AI model (Anthropic's Claude), which wrote much of the code and
the prose. The numbers are not written by the model: code computes them from the box scores and
play-by-play, and automated checks stop the build if they do not add up.

## Contributors

- **RobotWhiteBread**: the idea, the questions, the source rules, every decision about what
  counts, and the checking.
- **Claude**, an AI model by Anthropic: most of the code that parses, checks and analyses the
  record, and much of the writing. Commits it helped write carry a `Co-Authored-By` line.

This repository holds the published pages. They are generated from a private analysis pipeline;
no box score or play-by-play log is redistributed here. The main rates come with their counts, and
the study results with a 95% interval.

## Data you can download

The `data/` folder holds tables this project computed, team figures only, so nobody has to collect
them again: every opponent's series record and every meeting's result, set scores, hitting and
side-out. `data/README.md` says what each column is and where it comes from.

Built 2026-12-12 from 86,587 rallies of 26 seasons (2001-2026).
