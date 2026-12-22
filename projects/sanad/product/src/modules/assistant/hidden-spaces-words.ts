// Word lists for hidden-spaces.ts. Words that are missing here only matter when
// a hidden character sits in them or beside them.

// Everyday words that stand next to other words in a sentence.
export const JOINING_WORDS = [
  ...['a', 'an', 'the', 'i', 'my', 'we', 'our', 'it', 'its', 'he', 'she', 'his'],
  ...['her', 'they', 'you', 'your', 'me', 'is', 'are', 'was', 'be', 'am', 'has'],
  ...['have', 'had', 'got', 'get', 'can', 'do', 'did', 'and', 'or', 'but', 'so'],
  ...['in', 'on', 'at', 'to', 'of', 'by', 'up', 'out', 'off', 'if', 'for', 'as'],
  ...['no', 'not', 'now', 'this', 'that', 'there', 'near', 'from', 'with', 'all'],
  ...['في', 'من', 'على', 'عن', 'مع', 'هل', 'ما', 'لا', 'يا', 'انا', 'هو', 'هي'],
  ...['عند', 'عندي', 'عنا', 'اني', 'ان', 'او', 'كل', 'قوي', 'قويه', 'جدا'],
];

// Longer words that begin or end with an emergency word, or fall apart into
// two known words. They are never cut.
export const WHOLE_WORDS = [
  // gas, leak, smell
  ...['gasket', 'gasoline', 'gasohol', 'gaseous', 'gaslight', 'gastight', 'gasworks'],
  ...['gasholder', 'gasometer', 'gastric', 'gastritis', 'gastronomy', 'gastronomic'],
  ...['gastropub', 'gastroenteritis', 'gasification', 'gasping', 'gassing', 'biogas'],
  ...['syngas', 'leakage', 'leakproof', 'leaky', 'smelly', 'odourless', 'odorless'],
  // fire, flame, smoke, burn
  ...['fireplace', 'fireproof', 'firewood', 'fireworks', 'firework', 'firecracker'],
  ...['firefighting', 'firefighter', 'firefly', 'fireflies', 'fireball', 'firebox'],
  ...['fireboxes', 'firebrick', 'fireclay', 'firearm', 'firebreak', 'fireguard'],
  ...['fireman', 'firemen', 'firedoor', 'firehouse', 'firepit', 'firepower'],
  ...['firelight', 'firelighter', 'firescreen', 'fireside', 'firestorm', 'firetruck'],
  ...['firewall', 'firestop', 'firestopping', 'firebird', 'firebomb', 'bonfire'],
  ...['campfire', 'ceasefire', 'crossfire', 'backfire', 'misfire', 'wildfire'],
  ...['bushfire', 'gunfire', 'spitfire', 'surefire', 'sapphire', 'flameproof'],
  ...['flamenco', 'inflamed', 'smokeless', 'smoker', 'smoky', 'smokestack'],
  ...['burner', 'burnout', 'burnish', 'burnished', 'burnishing', 'afterburner'],
  ...['heartburn', 'heartburning', 'sunburn', 'sunburnt', 'sideburn', 'windburn'],
  // flood, shock, spark, electric
  ...['floodlight', 'floodlit', 'floodwater', 'floodgate', 'floodplain'],
  ...['shocking', 'shockingly', 'shockproof', 'aftershock', 'sparkle', 'sparkled'],
  ...['sparkling', 'sparklingly', 'sparkler', 'sparkly', 'electrician'],
  ...['electrical', 'electrically', 'electricity', 'electrics', 'electrify'],
  ...['electrified', 'electrostatic', 'electrochemical', 'electronic', 'dielectric'],
  // chemicals and the body
  ...['acidic', 'acidity', 'acidify', 'antacid', 'placid', 'bleacher', 'biochemical'],
  ...['petrochemical', 'agrochemical', 'carbonate', 'carbonated', 'fluorocarbon'],
  ...['hydrocarbon', 'faceplate', 'facelift', 'faceless', 'facemask', 'interface'],
  ...['surface', 'subsurface', 'resurface', 'typeface', 'skinning', 'skinny'],
  ...['sheepskin', 'eyeglasses', 'eyelid', 'eyelash', 'eyelashes', 'eyebrow'],
  ...['eyelet', 'eyebolt', 'eyewash', 'eyewear', 'eyesight', 'eyepiece', 'eyesore'],
  ...['mouthpiece', 'mouthwash', 'mouthful', 'eggplant', 'eggshell', 'veggie'],
  // everyday words made of two known words
  ...['asking', 'forgot', 'forget', 'forgotten', 'without', 'cannot', 'into', 'onto'],
  ...['inside', 'outside', 'today', 'together', 'another', 'island', 'format'],
  // Arabic
  ...['اسبوعين', 'ذراعين', 'نوعين', 'موضعين', 'ضلعين', 'مربعين', 'اربعين'],
  ...['سبعين', 'تسعين', 'معين', 'تعيين', 'مزارعين', 'بائعين', 'مراجعين', 'صانعين'],
  ...['لاعين', 'دينار', 'مناره', 'اناره', 'منار', 'سنار', 'غازل', 'مغازل'],
  ...['حريقي', 'يغرق', 'كهربائي', 'كهربائيه', 'كهربائيا', 'هيدروكلوريك'],
];

// Pieces that finish or start a longer word and are no words themselves.
export const WORD_PARTS_AFTER = [
  ...['ket', 'kets', 'eous', 'tric', 'line', 'er', 'ers', 'ly', 'age', 'ages', 'ish'],
  ...['able', 'less', 'proof', 'ness', 'ous', 'ic', 'ity', 'ion', 'ions', 'ation'],
  ...['ian', 'ians', 'ed', 'es', 'ing', 'ling', 'let', 'lets', 'ment', 'al', 'ally'],
  ...['ين', 'يه', 'ات', 'ها', 'هم', 'نا', 'ون', 'يا', 'ان'],
];
export const WORD_PARTS_BEFORE = [
  ...['un', 're', 'non', 'anti', 'sub', 'pre', 'de', 'mis', 'bio', 'semi', 'multi'],
  ...['ال', 'وال', 'بال', 'لل', 'ست', 'مت'],
];

export const AFTER_APOSTROPHE = ['s', 't', 'd', 'm', 'll', 're', 've'];
