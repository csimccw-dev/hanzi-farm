window.FarmAnimalsSVG = (() => {
  let uidCounter = 0;

  function svgWrap(inner, cls = '') {
    return `<svg class="animal-svg ${cls}" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;
  }

  const builders = {
    rabbit: {
      standing: (g) => svgWrap(`
        <defs>
          <radialGradient id="${g}fur" cx="40%" cy="32%" r="68%">
            <stop offset="0%" stop-color="#FFFFFF"/>
            <stop offset="72%" stop-color="#FFF5F0"/>
            <stop offset="100%" stop-color="#EEDFD7"/>
          </radialGradient>
          <linearGradient id="${g}ear" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#FFC2D1"/>
            <stop offset="100%" stop-color="#FF94B0"/>
          </linearGradient>
        </defs>
        <ellipse cx="60" cy="108" rx="28" ry="6" fill="rgba(26,56,22,0.22)"/>
        <ellipse cx="44" cy="27" rx="9" ry="22" transform="rotate(-10 44 27)" fill="url(#${g}fur)" stroke="#CDBAB0" stroke-width="2"/>
        <ellipse cx="44" cy="28" rx="4.5" ry="14" transform="rotate(-10 44 28)" fill="url(#${g}ear)"/>
        <ellipse cx="76" cy="27" rx="9" ry="22" transform="rotate(10 76 27)" fill="url(#${g}fur)" stroke="#CDBAB0" stroke-width="2"/>
        <ellipse cx="76" cy="28" rx="4.5" ry="14" transform="rotate(10 76 28)" fill="url(#${g}ear)"/>
        <circle cx="84" cy="92" r="8" fill="#FFFFFF" stroke="#CDBAB0" stroke-width="1.8"/>
        <ellipse cx="60" cy="84" rx="22" ry="23" fill="url(#${g}fur)" stroke="#CDBAB0" stroke-width="2"/>
        <ellipse cx="60" cy="87" rx="13" ry="14" fill="#FFE8EF"/>
        <ellipse cx="47" cy="103" rx="8" ry="5.5" fill="url(#${g}fur)" stroke="#CDBAB0" stroke-width="1.8"/>
        <ellipse cx="73" cy="103" rx="8" ry="5.5" fill="url(#${g}fur)" stroke="#CDBAB0" stroke-width="1.8"/>
        <ellipse cx="40" cy="80" rx="6" ry="9" transform="rotate(20 40 80)" fill="url(#${g}fur)" stroke="#CDBAB0" stroke-width="1.8"/>
        <ellipse cx="80" cy="80" rx="6" ry="9" transform="rotate(-20 80 80)" fill="url(#${g}fur)" stroke="#CDBAB0" stroke-width="1.8"/>
        <circle cx="60" cy="54" r="22" fill="url(#${g}fur)" stroke="#CDBAB0" stroke-width="2"/>
        <circle cx="51" cy="52" r="3.4" fill="#2F231E"/>
        <circle cx="52" cy="50.7" r="1.2" fill="#FFFFFF"/>
        <circle cx="69" cy="52" r="3.4" fill="#2F231E"/>
        <circle cx="70" cy="50.7" r="1.2" fill="#FFFFFF"/>
        <circle cx="44" cy="58" r="4.2" fill="#FFA6BE" opacity="0.72"/>
        <circle cx="76" cy="58" r="4.2" fill="#FFA6BE" opacity="0.72"/>
        <ellipse cx="60" cy="57" rx="3.2" ry="2.2" fill="#FF7AA2"/>
        <path d="M56,61 Q60,65 64,61" fill="none" stroke="#5A463E" stroke-width="2" stroke-linecap="round"/>
      `, 'pose-standing'),

      walking: (g) => svgWrap(`
        <defs>
          <radialGradient id="${g}fur" cx="40%" cy="30%" r="70%">
            <stop offset="0%" stop-color="#FFFFFF"/>
            <stop offset="72%" stop-color="#FFF5F0"/>
            <stop offset="100%" stop-color="#EEDFD7"/>
          </radialGradient>
        </defs>
        <ellipse cx="60" cy="108" rx="30" ry="6" fill="rgba(26,56,22,0.22)"/>
        <circle cx="29" cy="85" r="8" fill="#FFFFFF" stroke="#CDBAB0" stroke-width="1.8"/>
        <ellipse cx="42" cy="101" rx="8" ry="5.5" transform="rotate(14 42 101)" fill="url(#${g}fur)" stroke="#CDBAB0" stroke-width="1.8"/>
        <ellipse cx="72" cy="103" rx="8" ry="5.5" transform="rotate(-12 72 103)" fill="url(#${g}fur)" stroke="#CDBAB0" stroke-width="1.8"/>
        <ellipse cx="56" cy="84" rx="25" ry="18" transform="rotate(-8 56 84)" fill="url(#${g}fur)" stroke="#CDBAB0" stroke-width="2"/>
        <ellipse cx="62" cy="88" rx="12" ry="11" fill="#FFE8EF"/>
        <ellipse cx="83" cy="82" rx="6" ry="9" transform="rotate(-26 83 82)" fill="url(#${g}fur)" stroke="#CDBAB0" stroke-width="1.8"/>
        <ellipse cx="63" cy="28" rx="8" ry="21" transform="rotate(-18 63 28)" fill="url(#${g}fur)" stroke="#CDBAB0" stroke-width="2"/>
        <ellipse cx="63" cy="29" rx="4" ry="13" transform="rotate(-18 63 29)" fill="#FFB3C6"/>
        <ellipse cx="78" cy="26" rx="8" ry="21" transform="rotate(-4 78 26)" fill="url(#${g}fur)" stroke="#CDBAB0" stroke-width="2"/>
        <ellipse cx="78" cy="27" rx="4" ry="13" transform="rotate(-4 78 27)" fill="#FFB3C6"/>
        <circle cx="77" cy="54" r="20" fill="url(#${g}fur)" stroke="#CDBAB0" stroke-width="2"/>
        <circle cx="84" cy="51" r="3.4" fill="#2F231E"/>
        <circle cx="85" cy="49.7" r="1.2" fill="#FFFFFF"/>
        <circle cx="76" cy="57" r="4.2" fill="#FFA6BE" opacity="0.72"/>
        <ellipse cx="95" cy="55" rx="3" ry="2.2" fill="#FF7AA2"/>
        <path d="M86,61 Q91,64 94,60" fill="none" stroke="#5A463E" stroke-width="2" stroke-linecap="round"/>
      `, 'pose-walking'),

      sleeping: (g) => svgWrap(`
        <defs>
          <radialGradient id="${g}fur" cx="40%" cy="30%" r="70%">
            <stop offset="0%" stop-color="#FFFFFF"/>
            <stop offset="72%" stop-color="#FFF5F0"/>
            <stop offset="100%" stop-color="#EEDFD7"/>
          </radialGradient>
        </defs>
        <ellipse cx="60" cy="106" rx="38" ry="7" fill="rgba(26,56,22,0.22)"/>
        <circle cx="25" cy="88" r="8" fill="#FFFFFF" stroke="#CDBAB0" stroke-width="1.8"/>
        <ellipse cx="56" cy="88" rx="30" ry="18" fill="url(#${g}fur)" stroke="#CDBAB0" stroke-width="2"/>
        <ellipse cx="44" cy="64" rx="18" ry="7.5" transform="rotate(-18 44 64)" fill="url(#${g}fur)" stroke="#CDBAB0" stroke-width="1.8"/>
        <ellipse cx="44" cy="64" rx="11" ry="3.8" transform="rotate(-18 44 64)" fill="#FFB3C6"/>
        <circle cx="78" cy="82" r="20" fill="url(#${g}fur)" stroke="#CDBAB0" stroke-width="2"/>
        <ellipse cx="90" cy="99" rx="9" ry="5" fill="url(#${g}fur)" stroke="#CDBAB0" stroke-width="1.8"/>
        <path d="M68,81 Q73,85 78,81" fill="none" stroke="#5A463E" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M83,81 Q88,85 93,81" fill="none" stroke="#5A463E" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="68" cy="87" r="3.5" fill="#FFB3C6" opacity="0.72"/>
        <circle cx="91" cy="87" r="3.5" fill="#FFB3C6" opacity="0.72"/>
        <ellipse cx="81" cy="87" rx="2.8" ry="2" fill="#FF7AA2"/>
        <text x="90" y="54" font-size="13" font-weight="900" fill="#2A659E">Z</text>
        <text x="100" y="42" font-size="11" font-weight="900" fill="#4689C8">z</text>
      `, 'pose-sleeping')
    },

    duck: {
      standing: (g) => svgWrap(`
        <defs>
          <radialGradient id="${g}body" cx="38%" cy="32%" r="68%">
            <stop offset="0%" stop-color="#FFF176"/>
            <stop offset="65%" stop-color="#FFD538"/>
            <stop offset="100%" stop-color="#F2AA18"/>
          </radialGradient>
          <linearGradient id="${g}beak" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#FFA93A"/>
            <stop offset="100%" stop-color="#E66C14"/>
          </linearGradient>
        </defs>
        <!-- Water ripple rings -->
        <ellipse cx="60" cy="98" rx="40" ry="9" fill="none" stroke="rgba(255,255,255,0.75)" stroke-width="2.2"/>
        <ellipse cx="60" cy="98" rx="29" ry="5.5" fill="rgba(195,242,255,0.35)"/>
        <!-- Tail feathers -->
        <path d="M24,78 Q12,68 18,62 Q28,67 34,74 Z" fill="url(#${g}body)" stroke="#D48B0E" stroke-width="1.8" stroke-linejoin="round"/>
        <!-- Body floating on water -->
        <path d="M24,82 Q26,64 56,64 Q88,64 90,82 Q88,96 56,96 Q26,96 24,82 Z" fill="url(#${g}body)" stroke="#D48B0E" stroke-width="2"/>
        <!-- Folded wing with highlight -->
        <ellipse cx="52" cy="79" rx="18" ry="10" transform="rotate(-6 52 79)" fill="#FFE66D" stroke="#D99312" stroke-width="1.8"/>
        <!-- Head -->
        <circle cx="74" cy="48" r="19" fill="url(#${g}body)" stroke="#D48B0E" stroke-width="2"/>
        <path d="M68,30 Q72,21 76,29" fill="none" stroke="#D48B0E" stroke-width="2.5" stroke-linecap="round"/>
        <!-- Eye & highlight -->
        <circle cx="79" cy="44" r="3.4" fill="#2B2118"/>
        <circle cx="80.2" cy="42.8" r="1.2" fill="#FFFFFF"/>
        <circle cx="71" cy="51" r="4" fill="#FF8C9E" opacity="0.62"/>
        <!-- Beak -->
        <path d="M90,46 Q107,44 106,52 Q104,58 89,55 Z" fill="url(#${g}beak)" stroke="#BA4F0A" stroke-width="1.8" stroke-linejoin="round"/>
      `, 'pose-swimming'),

      walking: (g) => svgWrap(`
        <defs>
          <radialGradient id="${g}body" cx="42%" cy="30%" r="68%">
            <stop offset="0%" stop-color="#FFF176"/>
            <stop offset="65%" stop-color="#FFD538"/>
            <stop offset="100%" stop-color="#F2AA18"/>
          </radialGradient>
        </defs>
        <!-- Splashing water ripples -->
        <ellipse cx="58" cy="100" rx="42" ry="9" fill="none" stroke="rgba(255,255,255,0.85)" stroke-width="2.4" stroke-dasharray="18 6"/>
        <circle cx="24" cy="90" r="3" fill="#FFFFFF" opacity="0.85"/>
        <circle cx="94" cy="88" r="2.8" fill="#FFFFFF" opacity="0.85"/>
        <circle cx="99" cy="80" r="2" fill="#E3F9FF" opacity="0.9"/>
        <!-- Tail -->
        <path d="M22,74 Q10,60 19,55 Q30,62 35,71 Z" fill="url(#${g}body)" stroke="#D48B0E" stroke-width="1.8"/>
        <!-- Leaning paddling body -->
        <ellipse cx="56" cy="80" rx="30" ry="17" transform="rotate(-6 56 80)" fill="url(#${g}body)" stroke="#D48B0E" stroke-width="2"/>
        <!-- Flapping raised wing -->
        <ellipse cx="46" cy="69" rx="16" ry="9" transform="rotate(-26 46 69)" fill="#FFF28A" stroke="#D99312" stroke-width="1.8"/>
        <!-- Head -->
        <circle cx="78" cy="46" r="18" fill="url(#${g}body)" stroke="#D48B0E" stroke-width="2"/>
        <circle cx="83" cy="42" r="3.4" fill="#2B2118"/>
        <circle cx="84.2" cy="40.8" r="1.2" fill="#FFFFFF"/>
        <circle cx="74" cy="49" r="3.8" fill="#FF8C9E" opacity="0.65"/>
        <!-- Open cheerful quacking beak -->
        <path d="M93,43 L109,41 L107,48 L92,49 Z" fill="#FF9829" stroke="#BA4F0A" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M92,50 L106,53 L102,57 L91,54 Z" fill="#E66C14" stroke="#BA4F0A" stroke-width="1.6" stroke-linejoin="round"/>
      `, 'pose-walking'),

      sleeping: (g) => svgWrap(`
        <defs>
          <radialGradient id="${g}body" cx="40%" cy="30%" r="70%">
            <stop offset="0%" stop-color="#FFF176"/>
            <stop offset="68%" stop-color="#FFD538"/>
            <stop offset="100%" stop-color="#F2AA18"/>
          </radialGradient>
        </defs>
        <ellipse cx="60" cy="100" rx="40" ry="8.5" fill="none" stroke="rgba(255,255,255,0.72)" stroke-width="2"/>
        <path d="M26,82 Q16,74 22,68 Q31,72 36,78 Z" fill="url(#${g}body)" stroke="#D48B0E" stroke-width="1.8"/>
        <ellipse cx="58" cy="84" rx="31" ry="16" fill="url(#${g}body)" stroke="#D48B0E" stroke-width="2"/>
        <ellipse cx="54" cy="83" rx="18" ry="10" fill="#FFE875" stroke="#D99312" stroke-width="1.8"/>
        <!-- Head nestled back on body -->
        <circle cx="74" cy="67" r="17" fill="url(#${g}body)" stroke="#D48B0E" stroke-width="2"/>
        <path d="M67,67 Q71,71 75,67" fill="none" stroke="#5A4224" stroke-width="2.1" stroke-linecap="round"/>
        <path d="M78,67 Q82,71 86,67" fill="none" stroke="#5A4224" stroke-width="2.1" stroke-linecap="round"/>
        <circle cx="67" cy="72" r="3.4" fill="#FF8C9E" opacity="0.65"/>
        <ellipse cx="87" cy="73" rx="7" ry="4" transform="rotate(14 87 73)" fill="#FF9829" stroke="#BA4F0A" stroke-width="1.6"/>
        <text x="90" y="47" font-size="13" font-weight="900" fill="#FFFFFF" stroke="#2A659E" stroke-width="0.7">Z</text>
        <text x="100" y="36" font-size="11" font-weight="900" fill="#FFFFFF" stroke="#2A659E" stroke-width="0.6">z</text>
      `, 'pose-sleeping')
    },

    sheep: {
      standing: (g) => svgWrap(`
        <defs>
          <radialGradient id="${g}wool" cx="38%" cy="30%" r="70%">
            <stop offset="0%" stop-color="#FFFFFF"/>
            <stop offset="72%" stop-color="#FAF7F2"/>
            <stop offset="100%" stop-color="#E4DCD2"/>
          </radialGradient>
          <radialGradient id="${g}face" cx="45%" cy="35%" r="65%">
            <stop offset="0%" stop-color="#FFF0DF"/>
            <stop offset="100%" stop-color="#F2D0B2"/>
          </radialGradient>
        </defs>
        <ellipse cx="60" cy="108" rx="28" ry="6" fill="rgba(26,56,22,0.22)"/>
        <rect x="44" y="90" width="8" height="16" rx="4" fill="#5A463E"/>
        <rect x="68" y="90" width="8" height="16" rx="4" fill="#5A463E"/>
        <g fill="url(#${g}wool)" stroke="#CFC6BA" stroke-width="2">
          <circle cx="45" cy="76" r="14"/>
          <circle cx="75" cy="76" r="14"/>
          <circle cx="60" cy="68" r="16"/>
          <circle cx="48" cy="88" r="13"/>
          <circle cx="72" cy="88" r="13"/>
          <circle cx="60" cy="86" r="16"/>
        </g>
        <ellipse cx="36" cy="48" rx="9" ry="5" transform="rotate(-20 36 48)" fill="url(#${g}face)" stroke="#C9A280" stroke-width="1.8"/>
        <ellipse cx="84" cy="48" rx="9" ry="5" transform="rotate(20 84 48)" fill="url(#${g}face)" stroke="#C9A280" stroke-width="1.8"/>
        <circle cx="60" cy="52" r="18" fill="url(#${g}face)" stroke="#C9A280" stroke-width="2"/>
        <circle cx="52" cy="34" r="8" fill="url(#${g}wool)" stroke="#CFC6BA" stroke-width="1.8"/>
        <circle cx="63" cy="32" r="9" fill="url(#${g}wool)" stroke="#CFC6BA" stroke-width="1.8"/>
        <circle cx="53" cy="52" r="3" fill="#2F231E"/>
        <circle cx="54" cy="50.8" r="1" fill="#FFFFFF"/>
        <circle cx="67" cy="52" r="3" fill="#2F231E"/>
        <circle cx="68" cy="50.8" r="1" fill="#FFFFFF"/>
        <circle cx="47" cy="57" r="3.6" fill="#FF9AA8" opacity="0.65"/>
        <circle cx="73" cy="57" r="3.6" fill="#FF9AA8" opacity="0.65"/>
        <path d="M56,59 Q60,63 64,59" fill="none" stroke="#5A463E" stroke-width="2" stroke-linecap="round"/>
      `, 'pose-standing'),

      walking: (g) => svgWrap(`
        <defs>
          <radialGradient id="${g}wool" cx="38%" cy="30%" r="70%">
            <stop offset="0%" stop-color="#FFFFFF"/>
            <stop offset="72%" stop-color="#FAF7F2"/>
            <stop offset="100%" stop-color="#E4DCD2"/>
          </radialGradient>
        </defs>
        <ellipse cx="58" cy="108" rx="32" ry="6" fill="rgba(26,56,22,0.22)"/>
        <rect x="35" y="88" width="8" height="18" rx="4" transform="rotate(14 35 88)" fill="#5A463E"/>
        <rect x="48" y="88" width="8" height="17" rx="4" transform="rotate(-10 48 88)" fill="#735B52"/>
        <rect x="65" y="88" width="8" height="18" rx="4" transform="rotate(-14 65 88)" fill="#5A463E"/>
        <g fill="url(#${g}wool)" stroke="#CFC6BA" stroke-width="2">
          <circle cx="40" cy="74" r="15"/>
          <circle cx="54" cy="68" r="17"/>
          <circle cx="68" cy="74" r="15"/>
          <circle cx="44" cy="84" r="14"/>
          <circle cx="62" cy="84" r="15"/>
        </g>
        <ellipse cx="70" cy="50" rx="8" ry="4.5" transform="rotate(-24 70 50)" fill="#F9DFC6" stroke="#C9A280" stroke-width="1.8"/>
        <circle cx="84" cy="54" r="17" fill="#FCE5CE" stroke="#C9A280" stroke-width="2"/>
        <circle cx="79" cy="37" r="8" fill="url(#${g}wool)" stroke="#CFC6BA" stroke-width="1.8"/>
        <circle cx="89" cy="53" r="3" fill="#2F231E"/>
        <circle cx="90" cy="51.8" r="1" fill="#FFFFFF"/>
        <circle cx="82" cy="59" r="3.6" fill="#FF9AA8" opacity="0.65"/>
        <path d="M88,61 Q93,64 96,60" fill="none" stroke="#5A463E" stroke-width="2" stroke-linecap="round"/>
      `, 'pose-walking'),

      sleeping: (g) => svgWrap(`
        <defs>
          <radialGradient id="${g}wool" cx="38%" cy="30%" r="70%">
            <stop offset="0%" stop-color="#FFFFFF"/>
            <stop offset="72%" stop-color="#FAF7F2"/>
            <stop offset="100%" stop-color="#E4DCD2"/>
          </radialGradient>
        </defs>
        <ellipse cx="60" cy="106" rx="38" ry="7" fill="rgba(26,56,22,0.22)"/>
        <g fill="url(#${g}wool)" stroke="#CFC6BA" stroke-width="2">
          <circle cx="38" cy="86" r="15"/>
          <circle cx="53" cy="80" r="17"/>
          <circle cx="68" cy="86" r="15"/>
          <circle cx="46" cy="94" r="13"/>
          <circle cx="62" cy="94" r="14"/>
        </g>
        <ellipse cx="70" cy="78" rx="8" ry="4.5" transform="rotate(-22 70 78)" fill="#F9DFC6" stroke="#C9A280" stroke-width="1.8"/>
        <circle cx="83" cy="85" r="17" fill="#FCE5CE" stroke="#C9A280" stroke-width="2"/>
        <circle cx="79" cy="69" r="7.5" fill="url(#${g}wool)" stroke="#CFC6BA" stroke-width="1.8"/>
        <path d="M74,85 Q78,89 82,85" fill="none" stroke="#5A463E" stroke-width="2" stroke-linecap="round"/>
        <path d="M86,85 Q90,89 94,85" fill="none" stroke="#5A463E" stroke-width="2" stroke-linecap="round"/>
        <circle cx="75" cy="90" r="3.2" fill="#FF9AA8" opacity="0.65"/>
        <text x="90" y="56" font-size="13" font-weight="900" fill="#2A659E">Z</text>
        <text x="100" y="44" font-size="11" font-weight="900" fill="#4689C8">z</text>
      `, 'pose-sleeping')
    }
  };

  const ANIMAL_ART_VERSION = '95';
  const ART_SPECIES = new Set([
    'rabbit', 'duck', 'sheep',
    'clownfish', 'turtle', 'octopus',
    'giraffe', 'elephant', 'lion',
    'fox', 'squirrel', 'owl',
    'penguin', 'polarbear', 'seal',
    'panda', 'monkey', 'deer',
    'cow', 'pig', 'chick', 'alpaca',
    'hedgehog', 'koala', 'otter', 'dolphin',
    'crab', 'swan', 'reindeer', 'shiba'
  ]);
  const WATER_SPECIES = new Set(['clownfish', 'turtle', 'octopus', 'dolphin']);

  function register(extraBuilders) {
    if (extraBuilders && typeof extraBuilders === 'object') {
      Object.assign(builders, extraBuilders);
    }
  }

  function renderSvgFallback(animalId, pose = 'standing', cls = '') {
    uidCounter += 1;
    const prefix = `g${uidCounter}_`;
    const species = builders[animalId] || builders.rabbit;
    const poseFn = typeof species === 'function'
      ? species
      : (species[pose] || species.standing);
    const svg = poseFn(prefix);
    const extraCls = (typeof cls === 'string' && cls.trim()) ? cls.trim() : '';
    return extraCls ? svg.replace('class="animal-svg ', `class="animal-svg ${extraCls} `) : svg;
  }

  function render(animalId, pose = 'standing', cls = '') {
    const id = ART_SPECIES.has(animalId) ? animalId : 'rabbit';
    const isWater = WATER_SPECIES.has(id);
    const poseCls = pose === 'sleeping'
      ? 'pose-sleeping'
      : (pose === 'walking'
        ? (isWater ? 'pose-swimming' : 'pose-walking')
        : (isWater ? 'pose-swimming' : 'pose-standing'));
    const extraCls = (typeof cls === 'string' && cls.trim()) ? cls.trim() : '';
    return `<div class="animal-art-wrap ${poseCls} ${extraCls}" data-animal-id="${id}">
      <span class="animal-ground-shadow" aria-hidden="true"></span>
      <div class="animal-pose-inner">
        <img class="animal-art-img art-awake" src="./images/animals/${id}.png?v=${ANIMAL_ART_VERSION}" alt="" draggable="false" decoding="async">
        <img class="animal-art-img art-sleep" src="./images/animals/${id}-sleep.png?v=${ANIMAL_ART_VERSION}" alt="" draggable="false" decoding="async">
      </div>
    </div>`;
  }

  function hasArt(animalId) {
    return ART_SPECIES.has(animalId);
  }

  return { render, renderSvgFallback, hasArt, register };
})();
