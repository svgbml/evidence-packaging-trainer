'use strict';
// Everything that differs per tool and is needed in more than one place.
const TOOL = {
  id: 'evidence-packaging-trainer',          // name of the repository; also the prefix for everything stored in the browser
  version: '1.1.0',      // the release gets the same number, with a v in front
  file: 'Evidence-Packaging-Trainer.html',      // the finished program in dist/
  connect: [],  // this tool gets no data from the internet
};
if (typeof module !== 'undefined') module.exports = TOOL;
