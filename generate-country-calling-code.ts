/** @walnut_method
 * name: Generate Country Calling Code
 * description: Looks up a country's international dialing code by country name and stores it in a runtime variable
 * actionType: custom_generate_country_calling_code
 * context: shared
 * needsLocator: false
 * category: Utility
 */
export async function generateCountryCallingCode(ctx) {
  const countryName = String(ctx.args[0] ?? '').trim();
  const variableName = String(ctx.args[1] ?? '').trim();

  if (!countryName) {
    throw new Error('Country name is required.');
  }
  if (!/^[A-Za-z][A-Za-z0-9_]*$/.test(variableName)) {
    throw new Error('Runtime variable name must start with a letter and contain only letters, numbers, or underscores.');
  }

  const normalize = (name) => name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/\s+/g, ' ');

  // International calling codes (not ISO two-letter country codes).
  const callingCodes = {
    'afghanistan': '+93', 'albania': '+355', 'algeria': '+213', 'andorra': '+376',
    'angola': '+244', 'antigua and barbuda': '+1', 'argentina': '+54', 'armenia': '+374',
    'australia': '+61', 'austria': '+43', 'azerbaijan': '+994', 'bahamas': '+1',
    'bahrain': '+973', 'bangladesh': '+880', 'barbados': '+1', 'belarus': '+375',
    'belgium': '+32', 'belize': '+501', 'benin': '+229', 'bhutan': '+975',
    'bolivia': '+591', 'bosnia and herzegovina': '+387', 'botswana': '+267', 'brazil': '+55',
    'brunei': '+673', 'bulgaria': '+359', 'burkina faso': '+226', 'burundi': '+257',
    'cabo verde': '+238', 'cape verde': '+238', 'cambodia': '+855', 'cameroon': '+237',
    'canada': '+1', 'central african republic': '+236', 'chad': '+235', 'chile': '+56',
    'china': '+86', 'colombia': '+57', 'comoros': '+269', 'congo': '+242',
    'republic of the congo': '+242', 'democratic republic of the congo': '+243',
    'dr congo': '+243', 'congo kinshasa': '+243', 'congo brazzaville': '+242',
    'costa rica': '+506', 'cote divoire': '+225', 'ivory coast': '+225', 'croatia': '+385',
    'cuba': '+53', 'cyprus': '+357', 'czechia': '+420', 'czech republic': '+420',
    'denmark': '+45', 'djibouti': '+253', 'dominica': '+1', 'dominican republic': '+1',
    'ecuador': '+593', 'egypt': '+20', 'el salvador': '+503', 'equatorial guinea': '+240',
    'eritrea': '+291', 'estonia': '+372', 'eswatini': '+268', 'swaziland': '+268',
    'ethiopia': '+251', 'fiji': '+679', 'finland': '+358', 'france': '+33',
    'gabon': '+241', 'gambia': '+220', 'the gambia': '+220', 'georgia': '+995',
    'germany': '+49', 'ghana': '+233', 'greece': '+30', 'grenada': '+1',
    'guatemala': '+502', 'guinea': '+224', 'guinea bissau': '+245', 'guyana': '+592',
    'haiti': '+509', 'honduras': '+504', 'hungary': '+36', 'iceland': '+354',
    'india': '+91', 'indonesia': '+62', 'iran': '+98', 'iraq': '+964',
    'ireland': '+353', 'israel': '+972', 'italy': '+39', 'jamaica': '+1',
    'japan': '+81', 'jordan': '+962', 'kazakhstan': '+7', 'kenya': '+254',
    'kiribati': '+686', 'kosovo': '+383', 'kuwait': '+965', 'kyrgyzstan': '+996',
    'laos': '+856', 'lao peoples democratic republic': '+856', 'latvia': '+371',
    'lebanon': '+961', 'lesotho': '+266', 'liberia': '+231', 'libya': '+218',
    'liechtenstein': '+423', 'lithuania': '+370', 'luxembourg': '+352', 'madagascar': '+261',
    'malawi': '+265', 'malaysia': '+60', 'maldives': '+960', 'mali': '+223',
    'malta': '+356', 'marshall islands': '+692', 'mauritania': '+222', 'mauritius': '+230',
    'mexico': '+52', 'micronesia': '+691', 'moldova': '+373', 'monaco': '+377',
    'mongolia': '+976', 'montenegro': '+382', 'morocco': '+212', 'mozambique': '+258',
    'myanmar': '+95', 'burma': '+95', 'namibia': '+264', 'nauru': '+674',
    'nepal': '+977', 'netherlands': '+31', 'new zealand': '+64', 'nicaragua': '+505',
    'niger': '+227', 'nigeria': '+234', 'north korea': '+850', 'democratic peoples republic of korea': '+850',
    'north macedonia': '+389', 'macedonia': '+389', 'norway': '+47', 'oman': '+968',
    'pakistan': '+92', 'palau': '+680', 'palestine': '+970', 'state of palestine': '+970',
    'panama': '+507', 'papua new guinea': '+675', 'paraguay': '+595', 'peru': '+51',
    'philippines': '+63', 'poland': '+48', 'portugal': '+351', 'qatar': '+974',
    'romania': '+40', 'russia': '+7', 'russian federation': '+7', 'rwanda': '+250',
    'saint kitts and nevis': '+1', 'st kitts and nevis': '+1', 'saint lucia': '+1',
    'st lucia': '+1', 'saint vincent and the grenadines': '+1', 'st vincent and the grenadines': '+1',
    'samoa': '+685', 'san marino': '+378', 'sao tome and principe': '+239',
    'saudi arabia': '+966', 'senegal': '+221', 'serbia': '+381', 'seychelles': '+248',
    'sierra leone': '+232', 'singapore': '+65', 'slovakia': '+421', 'slovenia': '+386',
    'solomon islands': '+677', 'somalia': '+252', 'south africa': '+27', 'south korea': '+82',
    'republic of korea': '+82', 'south sudan': '+211', 'spain': '+34', 'sri lanka': '+94',
    'sudan': '+249', 'suriname': '+597', 'sweden': '+46', 'switzerland': '+41',
    'syria': '+963', 'syrian arab republic': '+963', 'taiwan': '+886', 'tajikistan': '+992',
    'tanzania': '+255', 'thailand': '+66', 'timor leste': '+670', 'east timor': '+670',
    'togo': '+228', 'tonga': '+676', 'trinidad and tobago': '+1', 'tunisia': '+216',
    'turkey': '+90', 'turkiye': '+90', 'turkmenistan': '+993', 'tuvalu': '+688',
    'uganda': '+256', 'ukraine': '+380', 'united arab emirates': '+971', 'uae': '+971',
    'united kingdom': '+44', 'uk': '+44', 'great britain': '+44', 'united states': '+1',
    'united states of america': '+1', 'usa': '+1', 'us': '+1', 'uruguay': '+598',
    'uzbekistan': '+998', 'vanuatu': '+678', 'vatican city': '+39', 'holy see': '+39',
    'venezuela': '+58', 'vietnam': '+84', 'yemen': '+967', 'zambia': '+260', 'zimbabwe': '+263',
    'hong kong': '+852', 'macau': '+853', 'macao': '+853', 'puerto rico': '+1',
    'greenland': '+299', 'faroe islands': '+298', 'french polynesia': '+689'
  };

  const code = callingCodes[normalize(countryName)];
  if (!code) {
    throw new Error(`Unsupported country name: ${countryName}. Use a recognized country name or common alias.`);
  }

  ctx.setVariable(variableName, code);
  ctx.log(`Looked up the international calling code for ${countryName} and stored it in $[${variableName}].`);
}