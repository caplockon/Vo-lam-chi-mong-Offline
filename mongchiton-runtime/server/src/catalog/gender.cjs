// Gender of a character, and the portrait and body that go with it.
//
// The client's create screen sends only {name, party, head}: the sect decides the gender. The rule is the
// client's own at() in chunk-JDZN5XQZ (sects 1, 2, 6, 7, 8 are male, the others female), and it agrees with
// the create screen's portrait sets (chunk-DIDV7LM4 `headSet`: 1 for Thiếu Lâm and Toàn Chân, 3 for Cổ Mộ and
// Đào Hoa). The client refuses a portrait of the other gender, so `sex` must be right for `head` to show.
const MALE = 0,
  FEMALE = 1;
const MALE_SECTS = new Set([1, 2, 6, 7, 8]);
// Portraits: chunk-AW75MBJ3 `a` (first id per gender), ten per set, and a second set 100 higher.
const DEFAULT_HEAD = Object.freeze({ [MALE]: 10, [FEMALE]: 30 });
const HEADS_PER_SET = 10,
  SECOND_SET = 100;
// INFERRED from the art: 151 is the plain-clothed woman matching 158, with the same files (`mid` + `midm`),
// and the only clothes model in 146-158 that no item uses.
const DEFAULT_BODY = Object.freeze({ [MALE]: 158, [FEMALE]: 151 });
const LEGACY_BODY = 1; // what the earliest saves hold
const PLAIN_BODIES = new Set([LEGACY_BODY, ...Object.values(DEFAULT_BODY)]);

const genderOf = (sex) => (sex === FEMALE ? FEMALE : MALE);
const isMaleSect = (party) => MALE_SECTS.has(party);
const sexOfSect = (party) => (isMaleSect(party) ? MALE : FEMALE);
const defaultHead = (sex) => DEFAULT_HEAD[genderOf(sex)];
const defaultBody = (sex) => DEFAULT_BODY[genderOf(sex)];

function isHeadOf(sex, head) {
  const first = defaultHead(sex);
  return [first, first + SECOND_SET].some((from) => head >= from && head < from + HEADS_PER_SET);
}

const bodyFor = (sex, body) => (!body || PLAIN_BODIES.has(body) ? defaultBody(sex) : body);

// The {sex, body} a saved character should have. Characters of a female sect used to be saved as male with
// the male body; their portrait still tells them apart from one an admin made male on purpose.
function repairedLook(role) {
  const mistaken =
    role.sex !== FEMALE && role.party > 0 && !isMaleSect(role.party) && isHeadOf(FEMALE, role.head);
  const sex = mistaken ? FEMALE : genderOf(role.sex);
  return { sex, body: bodyFor(sex, role.body) };
}

// The {sex, body, head} after a gender change: a portrait of the other gender gives way to the default one.
function lookAs(role, sex) {
  const next = genderOf(sex),
    other = next === MALE ? FEMALE : MALE;
  return {
    sex: next,
    body: bodyFor(next, role.body),
    head: isHeadOf(other, role.head) ? defaultHead(next) : role.head,
  };
}

module.exports = {
  isMaleSect,
  sexOfSect,
  defaultHead,
  defaultBody,
  isHeadOf,
  repairedLook,
  lookAs,
};
