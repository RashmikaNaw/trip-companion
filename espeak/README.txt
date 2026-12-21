Free Sinhala voice used when the phone has no Sinhala text-to-speech voice of its own.

eSpeak NG speech synthesizer, licensed GPL-3.0-or-later.
Source: https://github.com/espeak-ng/espeak-ng (commit e13b602ce0bd81bb5b84f03631819fb2820fe19f)
WebAssembly build taken from the text2wav npm package (MIT wrapper): https://github.com/abbr/text2wav.node.js
Only the Sinhala data files are included here (data/si_dict, data/si, data/f3 and the shared phoneme tables).
espeak-ng.js was changed to load those files in a browser instead of from Node's file system.
