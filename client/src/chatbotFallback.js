import { DELIVERY_FEES } from './deliveryLocation.js';

const HOURS = '6:00 AM - 9:00 PM';
const WHATSAPP_NUMBER = '+94 77 123 4567';

const normalize = value => value
  .toLowerCase()
  .replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ')
  .trim();

const hasAny = (text, terms) => terms.some(term => text.includes(normalize(term)));

function detectLanguage(message, requestedLanguage) {
  if (requestedLanguage && requestedLanguage !== 'auto') return requestedLanguage;
  if (/[\u0D80-\u0DFF]/u.test(message)) return 'si';
  if (/[\u0B80-\u0BFF]/u.test(message)) return 'ta';
  if (/\b(sinhala|singlish)\b.*\b(puluwand|puluwanda|can|speak|support)\b|\b(singlish|kiyakda|kiyada|thiyenawada|monawada|kema|adu|karanna|ganna|puluwand|puluwanda)\b|monawad|thiyenne/i.test(message)) {
    return 'singlish';
  }
  if (/\bsinhala\b/i.test(message)) return 'si';
  if (/\btamil\b/i.test(message)) return 'ta';
  return 'en';
}

function findDeliveryZone(text) {
  const zones = [
    { name: 'Kegalle Town', terms: ['kegalle town', 'kegalle', 'කෑගල්ල', 'கேகாலை'] },
    { name: 'Mawanella', terms: ['mawanella', 'මාවනැල්ල', 'மாவனல்லை'] },
    { name: 'Rambukkana', terms: ['rambukkana', 'රඹුක්කන', 'ரம்புக்கனை'] },
    { name: 'Warakapola', terms: ['warakapola', 'වරකාපොළ', 'வரக்காபொல'] },
    { name: 'Kegalle Suburbs', terms: ['suburb', 'suburbs', 'අවට', 'புறநகர்'] }
  ];
  return zones.find(zone => hasAny(text, zone.terms))?.name;
}

function findMenuItems(text, menuItems) {
  const namedMatches = menuItems.filter(item => {
    const name = normalize(item.name);
    return name.length > 2 && text.includes(name);
  });
  if (namedMatches.length) return { items: namedMatches, intent: 'items' };

  const aliases = [
    { terms: ['kibula', 'kibula banis', 'kibula bun', 'bun', 'buns', 'banis', 'bun monawada thiyenne', 'bun monawdathiyenne', 'බනිස්', 'பன்', 'பன்ஸ்'], intent: 'bun', match: item => /kibula|banis|bun|bread|roti|viyana roll|samosa/i.test(item.name) },
    { terms: ['birthday cake', 'birthday cakes', 'කේක්', 'கேக்'], match: item => /birthday cake/i.test(item.name) },
    { terms: ['brownie', 'brownies', 'බ්‍රව්නී', 'பிரௌனி'], match: item => /brownie/i.test(item.name) },
    { terms: ['muffin', 'muffins', 'මෆින්', 'மஃபின்'], match: item => /muffin/i.test(item.name) },
    { terms: ['kottu', 'කොත්තු', 'கொத்து'], match: item => /rice|noodle/i.test(item.name) },
    { terms: ['rice', 'fried rice', 'බත්', 'ரைஸ்', 'சாதம்'], match: item => /rice|biriyani|lamp rice/i.test(item.name) },
    { terms: ['noodle', 'noodles', 'නූඩ්ල්ස්', 'நூடுல்ஸ்'], match: item => /noodle/i.test(item.name) },
    { terms: ['bread', 'පාන්', 'பிரெட்'], match: item => /bread/i.test(item.name) },
    { terms: ['roti', 'ரொட்டி', 'රොටි'], match: item => /roti/i.test(item.name) },
    { terms: ['samosa', 'සමෝසා', 'சமோசா'], match: item => /samosa/i.test(item.name) },
    { terms: ['burger', 'බර්ගර්', 'பர்கர்'], match: item => /burger/i.test(item.name) },
    { terms: ['juice', 'ජූස්', 'ஜூஸ்'], match: item => /juice/i.test(item.name) }
  ];

  const matchingAlias = aliases.find(alias => hasAny(text, alias.terms));
  if (matchingAlias) {
    return {
      items: menuItems.filter(matchingAlias.match),
      intent: matchingAlias.intent || 'items'
    };
  }

  if (hasAny(text, ['cake', 'cakes', 'කේක්', 'கேக்'])) {
    return { items: menuItems.filter(item => item.category === 'Cakes'), intent: 'items' };
  }
  if (hasAny(text, ['short eat', 'short eats', 'snack', 'snacks', 'කෙටි කෑම', 'சிற்றுண்டி'])) {
    return { items: menuItems.filter(item => item.category === 'Short Eats'), intent: 'items' };
  }
  return { items: [], intent: 'items' };
}

function formatItems(items) {
  return items.map(item => `${item.name} - Rs. ${Number(item.price).toLocaleString()}`).join(', ');
}

function localizeReply(language, intent, values = {}) {
  const { itemsText = '', zone = '', fee = '', feesText = '', budget = '', query = '' } = values;
  const replies = {
    en: {
      delivery: zone
        ? `Delivery to ${zone} is Rs. ${fee}. Fees vary by exact delivery location.`
        : `Delivery fees: ${feesText}. Choose your exact location at checkout for the final fee.`,
      hours: `We're open daily from ${HOURS}.`,
      order: `Add items to your cart, enter your delivery details at checkout, then choose “Order via WhatsApp”. WhatsApp: ${WHATSAPP_NUMBER}.`,
      budget: `Options up to Rs. ${budget}: ${itemsText || 'Sorry, I could not find a menu item in that budget.'}.`,
      items: `Available options and prices: ${itemsText}. Tap + Add on an item to put it in your cart.`,
      bun: `Buns are not listed separately. Similar bakery and snack items: ${itemsText}. Tap + Add to add one to your cart.`,
      kottu: `Kottu is not listed on the current menu. Rice and noodle options include: ${itemsText}. Tap + Add to add one to your cart.`,
      capability: `Yes! I can help in Sinhala, Singlish, English, and Tamil. You can choose a language above or ask in the language you prefer.`,
      fallback: `I couldn't match “${query}” to a menu item. ${itemsText ? `You could try these from our menu: ${itemsText}.` : 'Could you clarify the food category or your budget?'} Ask about a category or budget and I can narrow it down.`
    },
    singlish: {
      delivery: zone
        ? `${zone} delivery fee eka Rs. ${fee}. Exact location eka checkout eke select karanna.`
        : `Delivery fees: ${feesText}. Final fee eka checkout eke location eka select karama balanna puluwan.`,
      hours: `Api dawasema ${HOURS} open.`,
      order: `Items cart ekata add karala delivery details dila checkout eke “Order via WhatsApp” select karanna. WhatsApp: ${WHATSAPP_NUMBER}.`,
      budget: `Rs. ${budget} ta adu options: ${itemsText || 'Me budget ekata menu item ekak hambune ne.'}.`,
      items: `Thiyena items saha prices: ${itemsText}. Cart ekata add karanna + Add tap karanna.`,
      bun: `Buns menu eke separate list karala ne. Similar bakery/short eats: ${itemsText}. Cart ekata add karanna + Add tap karanna.`,
      kottu: `Current menu eke kottu list karala ne. Rice/noodle options: ${itemsText}. Cart ekata add karanna + Add tap karanna.`,
      capability: `Ow! Sinhala, Singlish, English saha Tamil walin udaw karanna puluwan. Udin language eka select karanna, nathnam oyata kamathi basawenma ahanna.`,
      fallback: `“${query}” menu eke hoyaganna bari una. ${itemsText ? `Menu eke mewa try karanna: ${itemsText}.` : 'Food category eka hari budget eka hari poddak pahadili karanna puluwanda?'} Category ekak hari budget ekak hari kiyanna, options hoyala dennam.`
    },
    si: {
      delivery: zone
        ? `${zone} ප්‍රදේශයට ඩිලිවරි ගාස්තුව රු. ${fee}යි. නිශ්චිත ස්ථානය අනුව ගාස්තුව වෙනස් විය හැක.`
        : `ඩිලිවරි ගාස්තු: ${feesText}. අවසාන ගාස්තුව checkout හිදී ස්ථානය තේරූ විට පෙන්වයි.`,
      hours: `අපි දිනපතා ${HOURS} විවෘතයි.`,
      order: `අයිතම cart එකට එක් කර delivery විස්තර පුරවා checkout හි “Order via WhatsApp” තෝරන්න. WhatsApp: ${WHATSAPP_NUMBER}.`,
      budget: `රු. ${budget} දක්වා ඇති විකල්ප: ${itemsText || 'මෙම මිලට මෙනු අයිතමයක් හමු වුණේ නැහැ.'}.`,
      items: `ලබාගත හැකි අයිතම සහ මිල: ${itemsText}. Cart එකට එක් කිරීමට + Add ඔබන්න.`,
      bun: `බනිස් වෙනම මෙනුවේ නැහැ. ඒ වෙනුවට ඇති බේකරි සහ කෙටි කෑම: ${itemsText}. Cart එකට එක් කිරීමට + Add ඔබන්න.`,
      kottu: `දැනට මෙනුවේ කොත්තු සඳහන් කර නැහැ. බත් සහ නූඩ්ල්ස් විකල්ප: ${itemsText}. Cart එකට එක් කිරීමට + Add ඔබන්න.`,
      capability: `ඔව්! මට සිංහල, Singlish, English සහ දෙමළ භාෂාවලින් උදව් කරන්න පුළුවන්. ඉහළින් භාෂාව තෝරන්න, නැත්නම් කැමති භාෂාවකින් අහන්න.`,
      fallback: `“${query}” මෙනුවේ හඳුනාගන්න බැරි වුණා. ${itemsText ? `මෙනුවෙන් මේවා බලන්න: ${itemsText}.` : 'කෑම වර්ගය හෝ ඔබේ අයවැය තව ටිකක් පැහැදිලි කරන්න පුළුවන්ද?'} වර්ගයක් හෝ අයවැයක් කිව්වොත් ගැළපෙන විකල්ප සොයා දෙන්නම්.`
    },
    ta: {
      delivery: zone
        ? `${zone} பகுதிக்கான டெலிவரி கட்டணம் ரூ. ${fee}. சரியான இடத்தைப் பொறுத்து கட்டணம் மாறலாம்.`
        : `டெலிவரி கட்டணங்கள்: ${feesText}. இறுதிக் கட்டணம் checkout-இல் இடத்தைத் தேர்ந்தெடுத்ததும் காட்டப்படும்.`,
      hours: `நாங்கள் தினமும் ${HOURS} திறந்திருப்போம்.`,
      order: `பொருட்களை cart-இல் சேர்த்து, டெலிவரி விவரங்களை checkout-இல் நிரப்பி “Order via WhatsApp” என்பதைத் தேர்ந்தெடுக்கவும். WhatsApp: ${WHATSAPP_NUMBER}.`,
      budget: `ரூ. ${budget} வரையிலான விருப்பங்கள்: ${itemsText || 'இந்த விலையில் மெனு பொருள் கிடைக்கவில்லை.'}.`,
      items: `கிடைக்கும் பொருட்களும் விலைகளும்: ${itemsText}. Cart-இல் சேர்க்க + Add என்பதைத் தேர்ந்தெடுக்கவும்.`,
      bun: `பன்ஸ் தனியாக மெனுவில் இல்லை. அருகிலுள்ள பேக்கரி மற்றும் சிற்றுண்டி வகைகள்: ${itemsText}. Cart-இல் சேர்க்க + Add என்பதைத் தேர்ந்தெடுக்கவும்.`,
      kottu: `தற்போதைய மெனுவில் கொத்து இல்லை. சாதம் மற்றும் நூடுல்ஸ் விருப்பங்கள்: ${itemsText}. Cart-இல் சேர்க்க + Add என்பதைத் தேர்ந்தெடுக்கவும்.`,
      capability: `ஆம்! சிங்களம், Singlish, ஆங்கிலம் மற்றும் தமிழில் உதவ முடியும். மேலே ஒரு மொழியைத் தேர்ந்தெடுக்கவும் அல்லது உங்களுக்கு விருப்பமான மொழியில் கேளுங்கள்.`,
      fallback: `“${query}” மெனுவில் கிடைக்கவில்லை. ${itemsText ? `மெனுவில் இவற்றைப் பார்க்கலாம்: ${itemsText}.` : 'உணவு வகை அல்லது உங்கள் பட்ஜெட்டைத் தெளிவுபடுத்த முடியுமா?'} ஒரு வகை அல்லது பட்ஜெட்டைக் கூறினால் பொருத்தமானவற்றைத் தேடுகிறேன்.`
    }
  };
  return (replies[language] || replies.en)[intent];
}

export function getChatbotFallbackReply(message, menuItems = [], requestedLanguage = 'auto') {
  const safeMessage = typeof message === 'string' ? message : String(message ?? '');
  const safeMenuItems = Array.isArray(menuItems)
    ? menuItems.filter(item => item && typeof item.name === 'string' && Number.isFinite(Number(item.price)))
    : [];
  const text = normalize(safeMessage);
  const language = detectLanguage(safeMessage, requestedLanguage);

  if (hasAny(text, ['sinhala', 'singlish', 'english', 'tamil']) || /\b(can you speak|do you speak|language support)\b/i.test(text)) {
    return { reply: localizeReply(language, 'capability'), language, recommendedItems: [] };
  }

  if (hasAny(text, ['delivery', 'deliver', 'fee', 'charges', 'ඩිලිවරි', 'බෙදාහැරීම', 'கட்டணம்', 'டெலிவரி'])) {
    const zone = findDeliveryZone(text);
    const feesText = Object.entries(DELIVERY_FEES)
      .map(([name, fee]) => `${name} Rs. ${fee}`)
      .join(', ');
    const reply = localizeReply(language, 'delivery', {
      zone,
      fee: zone ? DELIVERY_FEES[zone] : '',
      feesText
    });
    return { reply, language, recommendedItems: [] };
  }

  if (hasAny(text, ['hour', 'open', 'closing', 'time', 'වෙලාව', 'විවෘත', 'நேரம்', 'திறந்திருப்ப'])) {
    return { reply: localizeReply(language, 'hours'), language, recommendedItems: [] };
  }

  if (hasAny(text, ['whatsapp', 'order', 'checkout', 'ඇණවුම්', 'ඕඩර්', 'ஆர்டர்', 'ஆர்டர் செய்ய'])) {
    return { reply: localizeReply(language, 'order'), language, recommendedItems: [] };
  }

  const budgetMatch = text.match(/(?:under|below|less than|upto|up to|ta adu|ට අඩු|குறைவான)?\s*(?:rs\.?\s*)?(\d[\d,]*)/u);
  const isBudgetQuery = budgetMatch && hasAny(text, [
    'under', 'below', 'less than', 'upto', 'up to', 'budget', 'adu', 'අඩු', 'குறைவான', 'குறைந்த'
  ]);
  if (isBudgetQuery) {
    const budget = Number(budgetMatch[1].replace(/,/g, ''));
    const items = safeMenuItems
      .filter(item => Number(item.price) <= budget)
      .sort((left, right) => Number(left.price) - Number(right.price));
    const reply = localizeReply(language, 'budget', {
      budget: budget.toLocaleString(),
      itemsText: formatItems(items.slice(0, 5))
    });
    return { reply, language, recommendedItems: items.slice(0, 4) };
  }

  const { items, intent: menuIntent } = findMenuItems(text, safeMenuItems);
  if (items.length) {
    const isKottuQuery = hasAny(text, ['kottu', 'කොත්තු', 'கொத்து']);
    const isCategoryQuery = hasAny(text, ['menu', 'items', 'options', 'කෑම', 'உணவு']);
    const intent = isKottuQuery ? 'kottu' : menuIntent;
    const reply = localizeReply(language, intent, { itemsText: formatItems(items.slice(0, 5)) });
    return {
      reply,
      language,
      recommendedItems: items.slice(0, isCategoryQuery ? 4 : 5)
    };
  }

  const recommendedItems = safeMenuItems.slice(0, 3);
  return {
    reply: localizeReply(language, 'fallback', {
      query: safeMessage.replace(/\s+/g, ' ').trim().slice(0, 80),
      itemsText: formatItems(recommendedItems)
    }),
    language,
    recommendedItems
  };
}
