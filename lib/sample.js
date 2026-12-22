// Invented sample data, labelled as such in the UI.
const m = (type, quote, fix, trap, why) => ({ type, quote, fix, trap, why });
const past = m('Past tense', 'Yesterday I go to the market', 'Yesterday I went to the market', 'Yesterday I goed to the market', '"Yesterday" needs the past form of go.');
const past2 = m('Past tense', "I didn't went to school", "I didn't go to school", "I don't went to school", "After didn't, use the base verb.");
const agree = m('Verb agreement', "She don't like coffee", "She doesn't like coffee", "She not like coffee", 'He, she and it take doesn’t.');
const agree2 = m('Verb agreement', 'He have two sisters', 'He has two sisters', 'He haves two sisters', 'He, she and it take has.');
const since = m('Since / for', 'I am living here since five years', 'I have been living here for five years', 'I am living here for five years', 'Use for with a length of time.');
const prep = m('Missing word', 'Can you explain me this word', 'Can you explain this word to me', 'Can you explain to this word me', 'We explain something to someone.');
const sample = [
  { student: 'Sample A', sample: true, mistakes: [past, agree, since] },
  { student: 'Sample B', sample: true, mistakes: [past2, agree2] },
  { student: 'Sample C', sample: true, mistakes: [past, since] },
  { student: 'Sample D', sample: true, mistakes: [agree, prep] },
  { student: 'Sample E', sample: true, mistakes: [past2, agree2] },
];
export default sample;
