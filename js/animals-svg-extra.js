(() => {
  function svgWrap(inner, cls = '') {
    return `<svg class="animal-svg ${cls}" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;
  }

  function eye(cx, cy, r = 3.2) {
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#261C18"/><circle cx="${cx + 1.1}" cy="${cy - 1.1}" r="${r * 0.36}" fill="#FFFFFF"/>`;
  }

  function sleepEyes(x1, x2, y) {
    return `<path d="M${x1 - 4},${y} Q${x1},${y + 4} ${x1 + 4},${y}" fill="none" stroke="#4D3A30" stroke-width="2.1" stroke-linecap="round"/><path d="M${x2 - 4},${y} Q${x2},${y + 4} ${x2 + 4},${y}" fill="none" stroke="#4D3A30" stroke-width="2.1" stroke-linecap="round"/><text x="90" y="50" font-size="13" font-weight="900" fill="#2A659E">Z</text><text x="100" y="39" font-size="11" font-weight="900" fill="#4689C8">z</text>`;
  }

  window.FarmAnimalsSVG.register({
    // ==================== L8 AQUARIUM ====================
    clownfish: {
      standing: (g) => svgWrap(`
        <defs>
          <radialGradient id="${g}c" cx="40%" cy="35%" r="65%"><stop offset="0%" stop-color="#FFA94D"/><stop offset="100%" stop-color="#E8590C"/></radialGradient>
        </defs>
        <path d="M26,60 L10,43 Q16,60 10,77 Z" fill="url(#${g}c)" stroke="#332218" stroke-width="2"/>
        <path d="M46,35 Q56,20 66,35 Z" fill="#FF8C2B" stroke="#332218" stroke-width="2"/>
        <ellipse cx="60" cy="60" rx="34" ry="24" fill="url(#${g}c)" stroke="#332218" stroke-width="2.2"/>
        <path d="M46,38 Q41,60 46,82 L55,83 Q50,60 55,37 Z" fill="#FFFFFF" stroke="#332218" stroke-width="1.6"/>
        <path d="M70,39 Q65,60 70,81 L78,79 Q73,60 78,41 Z" fill="#FFFFFF" stroke="#332218" stroke-width="1.6"/>
        <ellipse cx="62" cy="70" rx="8" ry="11" transform="rotate(24 62 70)" fill="#FF922B" stroke="#332218" stroke-width="1.8"/>
        ${eye(82, 54, 3.4)}
        <circle cx="77" cy="62" r="3.6" fill="#FF7A99" opacity="0.6"/>
        <path d="M84,65 Q89,68 92,64" fill="none" stroke="#332218" stroke-width="2" stroke-linecap="round"/>
      `, 'pose-swimming'),

      walking: (g) => svgWrap(`
        <defs>
          <radialGradient id="${g}c" cx="40%" cy="35%" r="65%"><stop offset="0%" stop-color="#FFA94D"/><stop offset="100%" stop-color="#E8590C"/></radialGradient>
        </defs>
        <circle cx="101" cy="40" r="3.5" fill="rgba(255,255,255,0.8)" stroke="#9BE2F5" stroke-width="1.4"/>
        <circle cx="107" cy="28" r="5" fill="rgba(255,255,255,0.8)" stroke="#9BE2F5" stroke-width="1.4"/>
        <path d="M24,62 L8,45 Q14,62 8,79 Z" fill="url(#${g}c)" stroke="#332218" stroke-width="2"/>
        <ellipse cx="58" cy="62" rx="33" ry="23" transform="rotate(-6 58 62)" fill="url(#${g}c)" stroke="#332218" stroke-width="2.2"/>
        <path d="M45,40 Q40,62 45,84 L54,84 Q49,62 54,39 Z" fill="#FFFFFF" stroke="#332218" stroke-width="1.6"/>
        <path d="M68,40 Q63,62 68,82 L76,80 Q71,62 76,42 Z" fill="#FFFFFF" stroke="#332218" stroke-width="1.6"/>
        ${eye(81, 54, 3.4)}
        <circle cx="89" cy="61" r="3.2" fill="#E8590C" stroke="#332218" stroke-width="1.8"/>
      `, 'pose-walking'),

      sleeping: (g) => svgWrap(`
        <defs>
          <radialGradient id="${g}c" cx="40%" cy="35%" r="65%"><stop offset="0%" stop-color="#FFA94D"/><stop offset="100%" stop-color="#E8590C"/></radialGradient>
        </defs>
        <path d="M26,72 L12,58 Q17,72 12,86 Z" fill="url(#${g}c)" stroke="#332218" stroke-width="2"/>
        <ellipse cx="60" cy="74" rx="32" ry="22" fill="url(#${g}c)" stroke="#332218" stroke-width="2.2"/>
        <path d="M47,54 Q42,74 47,94 L56,95 Q51,74 56,53 Z" fill="#FFFFFF" stroke="#332218" stroke-width="1.6"/>
        <path d="M70,55 Q65,74 70,93 L77,91 Q72,74 77,57 Z" fill="#FFFFFF" stroke="#332218" stroke-width="1.6"/>
        <path d="M78,70 Q83,74 88,70" fill="none" stroke="#332218" stroke-width="2.2" stroke-linecap="round"/>
        <text x="88" y="47" font-size="13" font-weight="900" fill="#FFFFFF" stroke="#1E6B8A" stroke-width="0.6">Z</text>
        <text x="98" y="36" font-size="11" font-weight="900" fill="#FFFFFF" stroke="#1E6B8A" stroke-width="0.6">z</text>
      `, 'pose-sleeping')
    },

    turtle: {
      standing: (g) => svgWrap(`
        <defs>
          <radialGradient id="${g}sh" cx="40%" cy="30%" r="70%"><stop offset="0%" stop-color="#9BE068"/><stop offset="100%" stop-color="#4B9E38"/></radialGradient>
        </defs>
        <ellipse cx="35" cy="84" rx="11" ry="6" transform="rotate(-24 35 84)" fill="#7AD164" stroke="#3B7A2C" stroke-width="2"/>
        <ellipse cx="76" cy="84" rx="13" ry="7" transform="rotate(20 76 84)" fill="#7AD164" stroke="#3B7A2C" stroke-width="2"/>
        <ellipse cx="52" cy="70" rx="28" ry="18" fill="#E8D28C" stroke="#3B7A2C" stroke-width="2"/>
        <path d="M24,68 Q28,36 54,36 Q80,36 80,68 Z" fill="url(#${g}sh)" stroke="#3B7A2C" stroke-width="2.2"/>
        <polygon points="44,44 58,44 63,54 51,61 39,54" fill="#63B84D" stroke="#3B7A2C" stroke-width="1.5"/>
        <circle cx="88" cy="54" r="14" fill="#8BE074" stroke="#3B7A2C" stroke-width="2"/>
        ${eye(92, 51, 3)}
        <circle cx="86" cy="57" r="3.2" fill="#FF9AA8" opacity="0.65"/>
        <path d="M90,60 Q95,62 98,59" fill="none" stroke="#3B7A2C" stroke-width="1.8" stroke-linecap="round"/>
      `, 'pose-swimming'),

      walking: (g) => svgWrap(`
        <defs>
          <radialGradient id="${g}sh" cx="40%" cy="30%" r="70%"><stop offset="0%" stop-color="#9BE068"/><stop offset="100%" stop-color="#4B9E38"/></radialGradient>
        </defs>
        <ellipse cx="32" cy="83" rx="12" ry="6" transform="rotate(14 32 83)" fill="#7AD164" stroke="#3B7A2C" stroke-width="2"/>
        <ellipse cx="74" cy="82" rx="15" ry="7" transform="rotate(-32 74 82)" fill="#8BE074" stroke="#3B7A2C" stroke-width="2"/>
        <path d="M24,68 Q28,36 54,36 Q80,36 80,68 Z" fill="url(#${g}sh)" stroke="#3B7A2C" stroke-width="2.2"/>
        <circle cx="90" cy="50" r="14" fill="#8BE074" stroke="#3B7A2C" stroke-width="2"/>
        ${eye(94, 47, 3)}
        <circle cx="107" cy="40" r="3" fill="rgba(255,255,255,0.85)"/>
      `, 'pose-walking'),

      sleeping: (g) => svgWrap(`
        <defs>
          <radialGradient id="${g}sh" cx="40%" cy="30%" r="70%"><stop offset="0%" stop-color="#9BE068"/><stop offset="100%" stop-color="#4B9E38"/></radialGradient>
        </defs>
        <ellipse cx="56" cy="84" rx="31" ry="12" fill="#E8D28C" stroke="#3B7A2C" stroke-width="2"/>
        <path d="M24,80 Q28,46 56,46 Q84,46 86,80 Z" fill="url(#${g}sh)" stroke="#3B7A2C" stroke-width="2.2"/>
        <circle cx="88" cy="74" r="13" fill="#8BE074" stroke="#3B7A2C" stroke-width="2"/>
        <path d="M84,73 Q88,77 92,73" fill="none" stroke="#3B7A2C" stroke-width="2" stroke-linecap="round"/>
        <text x="90" y="50" font-size="13" font-weight="900" fill="#FFFFFF" stroke="#1E6B8A" stroke-width="0.6">Z</text>
      `, 'pose-sleeping')
    },

    octopus: {
      standing: (g) => svgWrap(`
        <defs>
          <radialGradient id="${g}oc" cx="40%" cy="30%" r="70%"><stop offset="0%" stop-color="#FF9EBB"/><stop offset="100%" stop-color="#E64980"/></radialGradient>
        </defs>
        <g fill="url(#${g}oc)" stroke="#A62856" stroke-width="2">
          <path d="M36,74 Q22,92 32,102 Q42,96 44,80"/>
          <path d="M50,76 Q44,98 54,104 Q60,96 58,78"/>
          <path d="M64,76 Q64,98 74,104 Q80,96 72,76"/>
          <path d="M78,74 Q94,90 86,101 Q78,96 74,78"/>
        </g>
        <circle cx="60" cy="54" r="27" fill="url(#${g}oc)" stroke="#A62856" stroke-width="2.2"/>
        ${eye(49, 53, 3.6)}
        ${eye(71, 53, 3.6)}
        <circle cx="42" cy="61" r="4.5" fill="#FF6B98" opacity="0.6"/>
        <circle cx="78" cy="61" r="4.5" fill="#FF6B98" opacity="0.6"/>
        <path d="M55,63 Q60,68 65,63" fill="none" stroke="#6E1436" stroke-width="2.2" stroke-linecap="round"/>
      `, 'pose-standing'),

      walking: (g) => svgWrap(`
        <defs>
          <radialGradient id="${g}oc" cx="40%" cy="30%" r="70%"><stop offset="0%" stop-color="#FF9EBB"/><stop offset="100%" stop-color="#E64980"/></radialGradient>
        </defs>
        <g fill="url(#${g}oc)" stroke="#A62856" stroke-width="2">
          <path d="M34,76 Q16,86 22,100 Q34,96 42,80"/>
          <path d="M50,78 Q46,102 58,104 Q64,94 60,78"/>
          <path d="M70,76 Q88,96 96,90 Q88,80 76,72"/>
        </g>
        <circle cx="62" cy="52" r="26" transform="rotate(-6 62 52)" fill="url(#${g}oc)" stroke="#A62856" stroke-width="2.2"/>
        ${eye(54, 51, 3.5)}
        ${eye(74, 51, 3.5)}
        <circle cx="64" cy="62" r="3.5" fill="#6E1436"/>
      `, 'pose-walking'),

      sleeping: (g) => svgWrap(`
        <defs>
          <radialGradient id="${g}oc" cx="40%" cy="30%" r="70%"><stop offset="0%" stop-color="#FF9EBB"/><stop offset="100%" stop-color="#E64980"/></radialGradient>
        </defs>
        <ellipse cx="60" cy="100" rx="38" ry="8" fill="rgba(0,0,0,0.14)"/>
        <path d="M24,96 Q42,88 60,96 Q78,88 96,96 Q84,104 60,102 Q36,104 24,96 Z" fill="url(#${g}oc)" stroke="#A62856" stroke-width="2"/>
        <ellipse cx="60" cy="76" rx="28" ry="22" fill="url(#${g}oc)" stroke="#A62856" stroke-width="2.2"/>
        ${sleepEyes(50, 70, 74)}
      `, 'pose-sleeping')
    },

    // ==================== L9 SAVANNA ====================
    giraffe: {
      standing: (g) => svgWrap(`
        <defs>
          <linearGradient id="${g}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FFE066"/><stop offset="100%" stop-color="#F5B82E"/></linearGradient>
        </defs>
        <ellipse cx="60" cy="110" rx="28" ry="5.5" fill="rgba(0,0,0,0.16)"/>
        <rect x="44" y="84" width="7" height="25" rx="3.5" fill="#F5B82E" stroke="#A66E14" stroke-width="1.6"/>
        <rect x="69" y="84" width="7" height="25" rx="3.5" fill="#F5B82E" stroke="#A66E14" stroke-width="1.6"/>
        <ellipse cx="60" cy="80" rx="20" ry="15" fill="url(#${g}g)" stroke="#A66E14" stroke-width="2"/>
        <rect x="52" y="42" width="16" height="36" rx="7" fill="url(#${g}g)" stroke="#A66E14" stroke-width="2"/>
        <circle cx="58" cy="54" r="3.5" fill="#C47420"/><circle cx="63" cy="66" r="3" fill="#C47420"/>
        <circle cx="51" cy="79" r="4" fill="#C47420"/><circle cx="68" cy="82" r="3.5" fill="#C47420"/>
        <line x1="53" y1="26" x2="51" y2="16" stroke="#A66E14" stroke-width="3" stroke-linecap="round"/><circle cx="51" cy="15" r="3.5" fill="#9E5614"/>
        <line x1="67" y1="26" x2="69" y2="16" stroke="#A66E14" stroke-width="3" stroke-linecap="round"/><circle cx="69" cy="15" r="3.5" fill="#9E5614"/>
        <ellipse cx="44" cy="30" rx="6" ry="3.5" transform="rotate(-18 44 30)" fill="#F5B82E" stroke="#A66E14" stroke-width="1.6"/>
        <ellipse cx="76" cy="30" rx="6" ry="3.5" transform="rotate(18 76 30)" fill="#F5B82E" stroke="#A66E14" stroke-width="1.6"/>
        <circle cx="60" cy="34" r="14" fill="url(#${g}g)" stroke="#A66E14" stroke-width="2"/>
        <ellipse cx="60" cy="40" rx="9" ry="5.5" fill="#FFF0C2"/>
        ${eye(54, 32, 2.8)}
        ${eye(66, 32, 2.8)}
        <path d="M57,41 Q60,44 63,41" fill="none" stroke="#7A4910" stroke-width="1.8" stroke-linecap="round"/>
      `, 'pose-standing'),

      walking: (g) => svgWrap(`
        <defs><linearGradient id="${g}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FFE066"/><stop offset="100%" stop-color="#F5B82E"/></linearGradient></defs>
        <ellipse cx="58" cy="110" rx="30" ry="5.5" fill="rgba(0,0,0,0.16)"/>
        <rect x="38" y="84" width="7" height="25" rx="3.5" transform="rotate(15 38 84)" fill="#F5B82E" stroke="#A66E14" stroke-width="1.6"/>
        <rect x="66" y="84" width="7" height="25" rx="3.5" transform="rotate(-15 66 84)" fill="#F5B82E" stroke="#A66E14" stroke-width="1.6"/>
        <ellipse cx="54" cy="78" rx="22" ry="14" fill="url(#${g}g)" stroke="#A66E14" stroke-width="2"/>
        <rect x="62" y="38" width="14" height="38" rx="6" transform="rotate(10 62 38)" fill="url(#${g}g)" stroke="#A66E14" stroke-width="2"/>
        <circle cx="50" cy="78" r="4" fill="#C47420"/><circle cx="68" cy="55" r="3.5" fill="#C47420"/>
        <line x1="68" y1="22" x2="67" y2="13" stroke="#A66E14" stroke-width="3" stroke-linecap="round"/><circle cx="67" cy="12" r="3" fill="#9E5614"/>
        <circle cx="74" cy="32" r="13" fill="url(#${g}g)" stroke="#A66E14" stroke-width="2"/>
        ${eye(79, 30, 2.8)}
      `, 'pose-walking'),

      sleeping: (g) => svgWrap(`
        <defs><linearGradient id="${g}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FFE066"/><stop offset="100%" stop-color="#F5B82E"/></linearGradient></defs>
        <ellipse cx="60" cy="106" rx="36" ry="6.5" fill="rgba(0,0,0,0.16)"/>
        <ellipse cx="52" cy="89" rx="26" ry="15" fill="url(#${g}g)" stroke="#A66E14" stroke-width="2"/>
        <circle cx="44" cy="86" r="4" fill="#C47420"/><circle cx="58" cy="91" r="3.5" fill="#C47420"/>
        <path d="M68,84 Q78,66 82,76" fill="none" stroke="#F5B82E" stroke-width="13" stroke-linecap="round"/>
        <circle cx="82" cy="78" r="13" fill="url(#${g}g)" stroke="#A66E14" stroke-width="2"/>
        ${sleepEyes(77, 87, 78)}
      `, 'pose-sleeping')
    },

    elephant: {
      standing: (g) => svgWrap(`
        <defs><radialGradient id="${g}e" cx="40%" cy="32%" r="70%"><stop offset="0%" stop-color="#C5DCF0"/><stop offset="100%" stop-color="#87ABC9"/></radialGradient></defs>
        <ellipse cx="60" cy="108" rx="30" ry="6" fill="rgba(0,0,0,0.16)"/>
        <rect x="40" y="88" width="12" height="18" rx="5" fill="url(#${g}e)" stroke="#557591" stroke-width="2"/>
        <rect x="68" y="88" width="12" height="18" rx="5" fill="url(#${g}e)" stroke="#557591" stroke-width="2"/>
        <ellipse cx="60" cy="78" rx="26" ry="22" fill="url(#${g}e)" stroke="#557591" stroke-width="2"/>
        <ellipse cx="33" cy="54" rx="13" ry="18" fill="url(#${g}e)" stroke="#557591" stroke-width="2"/><ellipse cx="33" cy="55" rx="7" ry="11" fill="#F7C2D0"/>
        <ellipse cx="87" cy="54" rx="13" ry="18" fill="url(#${g}e)" stroke="#557591" stroke-width="2"/><ellipse cx="87" cy="55" rx="7" ry="11" fill="#F7C2D0"/>
        <circle cx="60" cy="54" r="22" fill="url(#${g}e)" stroke="#557591" stroke-width="2"/>
        ${eye(50, 50, 3.2)}${eye(70, 50, 3.2)}
        <path d="M56,56 Q56,74 68,72 Q72,70 68,66" fill="none" stroke="#7598B5" stroke-width="8" stroke-linecap="round"/>
      `, 'pose-standing'),

      walking: (g) => svgWrap(`
        <defs><radialGradient id="${g}e" cx="40%" cy="32%" r="70%"><stop offset="0%" stop-color="#C5DCF0"/><stop offset="100%" stop-color="#87ABC9"/></radialGradient></defs>
        <ellipse cx="58" cy="108" rx="32" ry="6" fill="rgba(0,0,0,0.16)"/>
        <rect x="34" y="86" width="11" height="20" rx="5" transform="rotate(12 34 86)" fill="url(#${g}e)" stroke="#557591" stroke-width="2"/>
        <rect x="65" y="86" width="11" height="20" rx="5" transform="rotate(-12 65 86)" fill="url(#${g}e)" stroke="#557591" stroke-width="2"/>
        <ellipse cx="54" cy="74" rx="26" ry="20" fill="url(#${g}e)" stroke="#557591" stroke-width="2"/>
        <ellipse cx="64" cy="52" rx="11" ry="16" fill="url(#${g}e)" stroke="#557591" stroke-width="2"/><ellipse cx="64" cy="53" rx="6" ry="10" fill="#F7C2D0"/>
        <circle cx="78" cy="52" r="20" fill="url(#${g}e)" stroke="#557591" stroke-width="2"/>
        ${eye(85, 48, 3.1)}
        <path d="M94,54 Q106,52 102,40" fill="none" stroke="#87ABC9" stroke-width="7.5" stroke-linecap="round"/>
        <circle cx="105" cy="30" r="3" fill="#82D4F5"/><circle cx="96" cy="27" r="2.5" fill="#82D4F5"/>
      `, 'pose-walking'),

      sleeping: (g) => svgWrap(`
        <defs><radialGradient id="${g}e" cx="40%" cy="32%" r="70%"><stop offset="0%" stop-color="#C5DCF0"/><stop offset="100%" stop-color="#87ABC9"/></radialGradient></defs>
        <ellipse cx="60" cy="106" rx="38" ry="7" fill="rgba(0,0,0,0.16)"/>
        <ellipse cx="52" cy="86" rx="29" ry="18" fill="url(#${g}e)" stroke="#557591" stroke-width="2"/>
        <circle cx="78" cy="81" r="19" fill="url(#${g}e)" stroke="#557591" stroke-width="2"/>
        <ellipse cx="65" cy="82" rx="10" ry="14" fill="#9EC0DB" stroke="#557591" stroke-width="1.8"/>
        ${sleepEyes(74, 86, 80)}
      `, 'pose-sleeping')
    },

    lion: {
      standing: (g) => svgWrap(`
        <defs><radialGradient id="${g}l" cx="40%" cy="32%" r="70%"><stop offset="0%" stop-color="#FFD470"/><stop offset="100%" stop-color="#E69A28"/></radialGradient></defs>
        <ellipse cx="60" cy="108" rx="28" ry="6" fill="rgba(0,0,0,0.16)"/>
        <path d="M80,90 Q98,82 94,68" fill="none" stroke="#D98A22" stroke-width="5" stroke-linecap="round"/><circle cx="94" cy="66" r="5" fill="#A65314"/>
        <ellipse cx="60" cy="84" rx="21" ry="20" fill="url(#${g}l)" stroke="#9E5B14" stroke-width="2"/>
        <ellipse cx="48" cy="102" rx="7" ry="5" fill="url(#${g}l)" stroke="#9E5B14" stroke-width="1.8"/>
        <ellipse cx="72" cy="102" rx="7" ry="5" fill="url(#${g}l)" stroke="#9E5B14" stroke-width="1.8"/>
        <circle cx="60" cy="52" r="26" fill="#B85C1C" stroke="#7D380A" stroke-width="2"/>
        <circle cx="43" cy="34" r="6" fill="#E69A28" stroke="#9E5B14" stroke-width="1.8"/>
        <circle cx="77" cy="34" r="6" fill="#E69A28" stroke="#9E5B14" stroke-width="1.8"/>
        <circle cx="60" cy="53" r="19" fill="url(#${g}l)" stroke="#9E5B14" stroke-width="1.8"/>
        ${eye(52, 50, 3)}${eye(68, 50, 3)}
        <polygon points="57,55 63,55 60,59" fill="#7A360D"/>
        <path d="M55,61 Q60,65 65,61" fill="none" stroke="#7A360D" stroke-width="2" stroke-linecap="round"/>
      `, 'pose-standing'),

      walking: (g) => svgWrap(`
        <defs><radialGradient id="${g}l" cx="40%" cy="32%" r="70%"><stop offset="0%" stop-color="#FFD470"/><stop offset="100%" stop-color="#E69A28"/></radialGradient></defs>
        <ellipse cx="58" cy="108" rx="30" ry="6" fill="rgba(0,0,0,0.16)"/>
        <rect x="34" y="88" width="8" height="17" rx="4" transform="rotate(14 34 88)" fill="#E69A28" stroke="#9E5B14" stroke-width="1.8"/>
        <rect x="64" y="88" width="8" height="17" rx="4" transform="rotate(-14 64 88)" fill="#E69A28" stroke="#9E5B14" stroke-width="1.8"/>
        <ellipse cx="53" cy="78" rx="23" ry="16" fill="url(#${g}l)" stroke="#9E5B14" stroke-width="2"/>
        <circle cx="78" cy="52" r="24" fill="#B85C1C" stroke="#7D380A" stroke-width="2"/>
        <circle cx="80" cy="53" r="17" fill="url(#${g}l)" stroke="#9E5B14" stroke-width="1.8"/>
        ${eye(84, 50, 3)}
        <polygon points="90,55 95,55 92,59" fill="#7A360D"/>
      `, 'pose-walking'),

      sleeping: (g) => svgWrap(`
        <defs><radialGradient id="${g}l" cx="40%" cy="32%" r="70%"><stop offset="0%" stop-color="#FFD470"/><stop offset="100%" stop-color="#E69A28"/></radialGradient></defs>
        <ellipse cx="60" cy="106" rx="36" ry="6.5" fill="rgba(0,0,0,0.16)"/>
        <ellipse cx="52" cy="88" rx="26" ry="15" fill="url(#${g}l)" stroke="#9E5B14" stroke-width="2"/>
        <circle cx="79" cy="80" r="23" fill="#B85C1C" stroke="#7D380A" stroke-width="2"/>
        <circle cx="80" cy="81" r="16" fill="url(#${g}l)" stroke="#9E5B14" stroke-width="1.8"/>
        ${sleepEyes(74, 86, 80)}
      `, 'pose-sleeping')
    },

    // ==================== L10 FOREST ====================
    fox: {
      standing: (g) => svgWrap(`
        <defs><radialGradient id="${g}f" cx="40%" cy="30%" r="70%"><stop offset="0%" stop-color="#FF944D"/><stop offset="100%" stop-color="#D9531E"/></radialGradient></defs>
        <ellipse cx="60" cy="108" rx="28" ry="6" fill="rgba(0,0,0,0.16)"/>
        <path d="M78,90 Q106,82 98,58 Q88,68 78,82 Z" fill="url(#${g}f)" stroke="#8C310D" stroke-width="2"/><circle cx="97" cy="60" r="6" fill="#FFF7EE"/>
        <ellipse cx="60" cy="84" rx="20" ry="21" fill="url(#${g}f)" stroke="#8C310D" stroke-width="2"/>
        <ellipse cx="60" cy="87" rx="11" ry="14" fill="#FFF7EE"/>
        <ellipse cx="48" cy="103" rx="6.5" ry="4.5" fill="#3B2B23"/><ellipse cx="72" cy="103" rx="6.5" ry="4.5" fill="#3B2B23"/>
        <polygon points="38,44 35,18 54,34" fill="url(#${g}f)" stroke="#8C310D" stroke-width="2" stroke-linejoin="round"/>
        <polygon points="82,44 85,18 66,34" fill="url(#${g}f)" stroke="#8C310D" stroke-width="2" stroke-linejoin="round"/>
        <ellipse cx="60" cy="54" rx="22" ry="19" fill="url(#${g}f)" stroke="#8C310D" stroke-width="2"/>
        <path d="M40,56 Q60,72 80,56 Q72,72 60,73 Q48,72 40,56 Z" fill="#FFF7EE"/>
        ${eye(51, 51, 3)}${eye(69, 51, 3)}
        <circle cx="60" cy="61" r="3" fill="#2E2019"/>
      `, 'pose-standing'),

      walking: (g) => svgWrap(`
        <defs><radialGradient id="${g}f" cx="40%" cy="30%" r="70%"><stop offset="0%" stop-color="#FF944D"/><stop offset="100%" stop-color="#D9531E"/></radialGradient></defs>
        <ellipse cx="58" cy="108" rx="30" ry="6" fill="rgba(0,0,0,0.16)"/>
        <path d="M30,78 Q8,68 14,54 Q26,64 34,74 Z" fill="url(#${g}f)" stroke="#8C310D" stroke-width="2"/><circle cx="15" cy="56" r="5.5" fill="#FFF7EE"/>
        <rect x="38" y="88" width="7" height="17" rx="3.5" transform="rotate(14 38 88)" fill="#3B2B23"/>
        <rect x="64" y="88" width="7" height="17" rx="3.5" transform="rotate(-14 64 88)" fill="#3B2B23"/>
        <ellipse cx="54" cy="79" rx="22" ry="15" fill="url(#${g}f)" stroke="#8C310D" stroke-width="2"/>
        <polygon points="65,38 66,17 79,31" fill="url(#${g}f)" stroke="#8C310D" stroke-width="2"/>
        <ellipse cx="78" cy="52" rx="19" ry="16" fill="url(#${g}f)" stroke="#8C310D" stroke-width="2"/>
        <path d="M72,58 Q85,68 97,56 Q88,68 78,68 Z" fill="#FFF7EE"/>
        ${eye(82, 49, 3)}<circle cx="96" cy="56" r="2.8" fill="#2E2019"/>
      `, 'pose-walking'),

      sleeping: (g) => svgWrap(`
        <defs><radialGradient id="${g}f" cx="40%" cy="30%" r="70%"><stop offset="0%" stop-color="#FF944D"/><stop offset="100%" stop-color="#D9531E"/></radialGradient></defs>
        <ellipse cx="60" cy="106" rx="38" ry="7" fill="rgba(0,0,0,0.16)"/>
        <ellipse cx="58" cy="88" rx="30" ry="17" fill="url(#${g}f)" stroke="#8C310D" stroke-width="2"/>
        <circle cx="78" cy="82" r="18" fill="url(#${g}f)" stroke="#8C310D" stroke-width="2"/>
        <path d="M40,94 Q62,102 84,96" fill="none" stroke="#FFF7EE" stroke-width="8" stroke-linecap="round"/>
        ${sleepEyes(72, 84, 81)}
      `, 'pose-sleeping')
    },

    squirrel: {
      standing: (g) => svgWrap(`
        <defs><radialGradient id="${g}s" cx="40%" cy="32%" r="70%"><stop offset="0%" stop-color="#D98A4E"/><stop offset="100%" stop-color="#9E5222"/></radialGradient></defs>
        <ellipse cx="60" cy="108" rx="28" ry="6" fill="rgba(0,0,0,0.16)"/>
        <path d="M76,94 Q108,84 102,44 Q94,26 78,38 Q72,56 76,84 Z" fill="url(#${g}s)" stroke="#6E3410" stroke-width="2"/>
        <ellipse cx="56" cy="84" rx="20" ry="20" fill="url(#${g}s)" stroke="#6E3410" stroke-width="2"/>
        <ellipse cx="56" cy="86" rx="11" ry="13" fill="#FFF0DB"/>
        <ellipse cx="44" cy="40" rx="5" ry="11" transform="rotate(-10 44 40)" fill="url(#${g}s)" stroke="#6E3410" stroke-width="1.8"/>
        <ellipse cx="68" cy="40" rx="5" ry="11" transform="rotate(10 68 40)" fill="url(#${g}s)" stroke="#6E3410" stroke-width="1.8"/>
        <circle cx="56" cy="56" r="19" fill="url(#${g}s)" stroke="#6E3410" stroke-width="2"/>
        ${eye(49, 53, 3)}${eye(63, 53, 3)}
        <circle cx="44" cy="60" r="3.6" fill="#FF9AA8" opacity="0.7"/>
        <circle cx="68" cy="60" r="3.6" fill="#FF9AA8" opacity="0.7"/>
        <circle cx="56" cy="59" r="2.6" fill="#3E2010"/>
      `, 'pose-standing'),

      walking: (g) => svgWrap(`
        <defs><radialGradient id="${g}s" cx="40%" cy="32%" r="70%"><stop offset="0%" stop-color="#D98A4E"/><stop offset="100%" stop-color="#9E5222"/></radialGradient></defs>
        <ellipse cx="56" cy="108" rx="30" ry="6" fill="rgba(0,0,0,0.16)"/>
        <path d="M36,78 Q12,62 18,34 Q28,22 40,36 Q44,54 40,76 Z" fill="url(#${g}s)" stroke="#6E3410" stroke-width="2"/>
        <ellipse cx="58" cy="78" rx="20" ry="15" transform="rotate(-14 58 78)" fill="url(#${g}s)" stroke="#6E3410" stroke-width="2"/>
        <circle cx="76" cy="54" r="17" fill="url(#${g}s)" stroke="#6E3410" stroke-width="2"/>
        ${eye(82, 51, 3)}<circle cx="92" cy="56" r="2.5" fill="#3E2010"/>
      `, 'pose-walking'),

      sleeping: (g) => svgWrap(`
        <defs><radialGradient id="${g}s" cx="40%" cy="32%" r="70%"><stop offset="0%" stop-color="#D98A4E"/><stop offset="100%" stop-color="#9E5222"/></radialGradient></defs>
        <ellipse cx="60" cy="106" rx="34" ry="6.5" fill="rgba(0,0,0,0.16)"/>
        <ellipse cx="54" cy="88" rx="26" ry="16" fill="url(#${g}s)" stroke="#6E3410" stroke-width="2"/>
        <circle cx="76" cy="82" r="17" fill="url(#${g}s)" stroke="#6E3410" stroke-width="2"/>
        ${sleepEyes(70, 82, 81)}
      `, 'pose-sleeping')
    },

    owl: {
      standing: (g) => svgWrap(`
        <defs><radialGradient id="${g}o" cx="40%" cy="30%" r="70%"><stop offset="0%" stop-color="#A88264"/><stop offset="100%" stop-color="#6E4E37"/></radialGradient></defs>
        <ellipse cx="60" cy="108" rx="24" ry="5.5" fill="rgba(0,0,0,0.16)"/>
        <path d="M48,98 L45,106 M52,98 L55,106 M68,98 L65,106 M72,98 L75,106" stroke="#F09424" stroke-width="3" stroke-linecap="round"/>
        <ellipse cx="60" cy="68" rx="28" ry="33" fill="url(#${g}o)" stroke="#4A3221" stroke-width="2.2"/>
        <ellipse cx="60" cy="78" rx="18" ry="20" fill="#F5E6D3"/>
        <polygon points="36,42 32,26 48,34" fill="#6E4E37" stroke="#4A3221" stroke-width="1.8"/>
        <polygon points="84,42 88,26 72,34" fill="#6E4E37" stroke="#4A3221" stroke-width="1.8"/>
        <circle cx="48" cy="52" r="10" fill="#FFF8EB" stroke="#4A3221" stroke-width="1.8"/>
        <circle cx="72" cy="52" r="10" fill="#FFF8EB" stroke="#4A3221" stroke-width="1.8"/>
        ${eye(49, 52, 4)}${eye(71, 52, 4)}
        <polygon points="56,57 64,57 60,65" fill="#F59E0B" stroke="#B45309" stroke-width="1.5" stroke-linejoin="round"/>
      `, 'pose-standing'),

      walking: (g) => svgWrap(`
        <defs><radialGradient id="${g}o" cx="40%" cy="30%" r="70%"><stop offset="0%" stop-color="#A88264"/><stop offset="100%" stop-color="#6E4E37"/></radialGradient></defs>
        <ellipse cx="32" cy="58" rx="22" ry="10" transform="rotate(-24 32 58)" fill="#8A654A" stroke="#4A3221" stroke-width="2"/>
        <ellipse cx="88" cy="58" rx="22" ry="10" transform="rotate(24 88 58)" fill="#8A654A" stroke="#4A3221" stroke-width="2"/>
        <ellipse cx="60" cy="64" rx="24" ry="28" fill="url(#${g}o)" stroke="#4A3221" stroke-width="2.2"/>
        <ellipse cx="60" cy="74" rx="15" ry="16" fill="#F5E6D3"/>
        <circle cx="49" cy="50" r="9" fill="#FFF8EB" stroke="#4A3221" stroke-width="1.8"/>
        <circle cx="71" cy="50" r="9" fill="#FFF8EB" stroke="#4A3221" stroke-width="1.8"/>
        ${eye(50, 50, 3.6)}${eye(70, 50, 3.6)}
        <polygon points="56,55 64,55 60,62" fill="#F59E0B"/>
      `, 'pose-walking'),

      sleeping: (g) => svgWrap(`
        <defs><radialGradient id="${g}o" cx="40%" cy="30%" r="70%"><stop offset="0%" stop-color="#A88264"/><stop offset="100%" stop-color="#6E4E37"/></radialGradient></defs>
        <ellipse cx="60" cy="106" rx="26" ry="6" fill="rgba(0,0,0,0.16)"/>
        <ellipse cx="60" cy="74" rx="28" ry="30" fill="url(#${g}o)" stroke="#4A3221" stroke-width="2.2"/>
        <ellipse cx="60" cy="82" rx="18" ry="18" fill="#F5E6D3"/>
        <circle cx="48" cy="58" r="9.5" fill="#FFF8EB" stroke="#4A3221" stroke-width="1.8"/>
        <circle cx="72" cy="58" r="9.5" fill="#FFF8EB" stroke="#4A3221" stroke-width="1.8"/>
        ${sleepEyes(48, 72, 58)}
        <polygon points="56,63 64,63 60,70" fill="#F59E0B"/>
      `, 'pose-sleeping')
    },

    // ==================== L11 POLAR ICE ====================
    penguin: {
      standing: (g) => svgWrap(`
        <ellipse cx="60" cy="108" rx="24" ry="5.5" fill="rgba(30,70,110,0.18)"/>
        <ellipse cx="47" cy="104" rx="9" ry="4.5" fill="#FF9829" stroke="#C96508" stroke-width="1.6"/>
        <ellipse cx="73" cy="104" rx="9" ry="4.5" fill="#FF9829" stroke="#C96508" stroke-width="1.6"/>
        <ellipse cx="34" cy="74" rx="7" ry="17" transform="rotate(18 34 74)" fill="#2F3B4C"/>
        <ellipse cx="86" cy="74" rx="7" ry="17" transform="rotate(-18 86 74)" fill="#2F3B4C"/>
        <ellipse cx="60" cy="74" rx="25" ry="30" fill="#344154" stroke="#1E2733" stroke-width="2"/>
        <ellipse cx="60" cy="79" rx="18" ry="22" fill="#FFFFFF"/>
        <circle cx="60" cy="46" r="20" fill="#344154" stroke="#1E2733" stroke-width="2"/>
        <circle cx="52" cy="47" r="8" fill="#FFFFFF"/><circle cx="68" cy="47" r="8" fill="#FFFFFF"/>
        ${eye(52, 46, 3)}${eye(68, 46, 3)}
        <polygon points="55,51 65,51 60,58" fill="#FF9829" stroke="#C96508" stroke-width="1.4" stroke-linejoin="round"/>
      `, 'pose-standing'),

      walking: (g) => svgWrap(`
        <ellipse cx="60" cy="108" rx="26" ry="5.5" fill="rgba(30,70,110,0.18)"/>
        <ellipse cx="45" cy="102" rx="9" ry="4.5" transform="rotate(-14 45 102)" fill="#FF9829"/>
        <ellipse cx="74" cy="104" rx="9" ry="4.5" transform="rotate(14 74 104)" fill="#FF9829"/>
        <ellipse cx="32" cy="68" rx="7" ry="16" transform="rotate(36 32 68)" fill="#2F3B4C"/>
        <ellipse cx="88" cy="68" rx="7" ry="16" transform="rotate(-36 88 68)" fill="#2F3B4C"/>
        <ellipse cx="60" cy="74" rx="24" ry="29" transform="rotate(-6 60 74)" fill="#344154" stroke="#1E2733" stroke-width="2"/>
        <ellipse cx="60" cy="79" rx="17" ry="21" transform="rotate(-6 60 79)" fill="#FFFFFF"/>
        <circle cx="60" cy="45" r="19" fill="#344154" stroke="#1E2733" stroke-width="2"/>
        <circle cx="52" cy="46" r="7.5" fill="#FFFFFF"/><circle cx="68" cy="46" r="7.5" fill="#FFFFFF"/>
        ${eye(52, 45, 3)}${eye(68, 45, 3)}
        <polygon points="55,50 65,50 60,57" fill="#FF9829"/>
      `, 'pose-walking'),

      sleeping: (g) => svgWrap(`
        <ellipse cx="60" cy="108" rx="24" ry="5.5" fill="rgba(30,70,110,0.18)"/>
        <ellipse cx="47" cy="104" rx="8" ry="4" fill="#FF9829"/><ellipse cx="73" cy="104" rx="8" ry="4" fill="#FF9829"/>
        <ellipse cx="60" cy="76" rx="25" ry="28" fill="#344154" stroke="#1E2733" stroke-width="2"/>
        <ellipse cx="60" cy="81" rx="18" ry="21" fill="#FFFFFF"/>
        <circle cx="60" cy="50" r="19" fill="#344154" stroke="#1E2733" stroke-width="2"/>
        <circle cx="52" cy="51" r="7.5" fill="#FFFFFF"/><circle cx="68" cy="51" r="7.5" fill="#FFFFFF"/>
        ${sleepEyes(52, 68, 51)}
        <polygon points="55,55 65,55 60,61" fill="#FF9829"/>
      `, 'pose-sleeping')
    },

    polarbear: {
      standing: (g) => svgWrap(`
        <defs><radialGradient id="${g}pb" cx="40%" cy="30%" r="70%"><stop offset="0%" stop-color="#FFFFFF"/><stop offset="100%" stop-color="#DCEBF5"/></radialGradient></defs>
        <ellipse cx="60" cy="108" rx="28" ry="6" fill="rgba(30,70,110,0.18)"/>
        <circle cx="41" cy="36" r="9" fill="url(#${g}pb)" stroke="#A7C2D6" stroke-width="2"/><circle cx="41" cy="36" r="4.5" fill="#CFE4F2"/>
        <circle cx="79" cy="36" r="9" fill="url(#${g}pb)" stroke="#A7C2D6" stroke-width="2"/><circle cx="79" cy="36" r="4.5" fill="#CFE4F2"/>
        <ellipse cx="60" cy="84" rx="24" ry="23" fill="url(#${g}pb)" stroke="#A7C2D6" stroke-width="2"/>
        <ellipse cx="47" cy="103" rx="8" ry="5.5" fill="#DCEBF5" stroke="#A7C2D6" stroke-width="1.8"/>
        <ellipse cx="73" cy="103" rx="8" ry="5.5" fill="#DCEBF5" stroke="#A7C2D6" stroke-width="1.8"/>
        <circle cx="60" cy="54" r="22" fill="url(#${g}pb)" stroke="#A7C2D6" stroke-width="2"/>
        <ellipse cx="60" cy="59" rx="10" ry="7.5" fill="#FFFFFF"/>
        ${eye(51, 50, 3)}${eye(69, 50, 3)}
        <ellipse cx="60" cy="56" rx="4" ry="2.8" fill="#2E3B47"/>
        <path d="M56,62 Q60,65 64,62" fill="none" stroke="#2E3B47" stroke-width="2" stroke-linecap="round"/>
      `, 'pose-standing'),

      walking: (g) => svgWrap(`
        <defs><radialGradient id="${g}pb" cx="40%" cy="30%" r="70%"><stop offset="0%" stop-color="#FFFFFF"/><stop offset="100%" stop-color="#DCEBF5"/></radialGradient></defs>
        <ellipse cx="58" cy="108" rx="32" ry="6" fill="rgba(30,70,110,0.18)"/>
        <rect x="34" y="88" width="10" height="18" rx="5" transform="rotate(14 34 88)" fill="#DCEBF5" stroke="#A7C2D6" stroke-width="1.8"/>
        <rect x="64" y="88" width="10" height="18" rx="5" transform="rotate(-14 64 88)" fill="#DCEBF5" stroke="#A7C2D6" stroke-width="1.8"/>
        <ellipse cx="54" cy="79" rx="25" ry="17" fill="url(#${g}pb)" stroke="#A7C2D6" stroke-width="2"/>
        <circle cx="78" cy="55" r="19" fill="url(#${g}pb)" stroke="#A7C2D6" stroke-width="2"/>
        <circle cx="71" cy="39" r="7" fill="url(#${g}pb)" stroke="#A7C2D6" stroke-width="1.8"/>
        ${eye(85, 51, 3)}<circle cx="96" cy="56" r="3" fill="#2E3B47"/>
      `, 'pose-walking'),

      sleeping: (g) => svgWrap(`
        <defs><radialGradient id="${g}pb" cx="40%" cy="30%" r="70%"><stop offset="0%" stop-color="#FFFFFF"/><stop offset="100%" stop-color="#DCEBF5"/></radialGradient></defs>
        <ellipse cx="60" cy="106" rx="38" ry="7" fill="rgba(30,70,110,0.18)"/>
        <ellipse cx="52" cy="88" rx="29" ry="17" fill="url(#${g}pb)" stroke="#A7C2D6" stroke-width="2"/>
        <circle cx="78" cy="82" r="18" fill="url(#${g}pb)" stroke="#A7C2D6" stroke-width="2"/>
        ${sleepEyes(73, 85, 81)}
      `, 'pose-sleeping')
    },

    seal: {
      standing: (g) => svgWrap(`
        <defs><radialGradient id="${g}sl" cx="40%" cy="30%" r="70%"><stop offset="0%" stop-color="#EBF2F7"/><stop offset="100%" stop-color="#B0C4D4"/></radialGradient></defs>
        <ellipse cx="60" cy="106" rx="32" ry="6" fill="rgba(255,255,255,0.45)"/>
        <ellipse cx="40" cy="96" rx="12" ry="6" transform="rotate(-12 40 96)" fill="#B0C4D4" stroke="#7A93A8" stroke-width="1.8"/>
        <ellipse cx="80" cy="96" rx="12" ry="6" transform="rotate(12 80 96)" fill="#B0C4D4" stroke="#7A93A8" stroke-width="1.8"/>
        <path d="M32,96 Q36,56 60,54 Q84,56 88,96 Z" fill="url(#${g}sl)" stroke="#7A93A8" stroke-width="2"/>
        <circle cx="60" cy="50" r="20" fill="url(#${g}sl)" stroke="#7A93A8" stroke-width="2"/>
        ${eye(51, 47, 3.3)}${eye(69, 47, 3.3)}
        <ellipse cx="60" cy="54" rx="4" ry="2.6" fill="#3B4957"/>
        <circle cx="44" cy="54" r="3.6" fill="#FFA6BE" opacity="0.65"/><circle cx="76" cy="54" r="3.6" fill="#FFA6BE" opacity="0.65"/>
        <path d="M55,58 Q60,62 65,58" fill="none" stroke="#3B4957" stroke-width="2" stroke-linecap="round"/>
      `, 'pose-standing'),

      walking: (g) => svgWrap(`
        <defs><radialGradient id="${g}sl" cx="40%" cy="30%" r="70%"><stop offset="0%" stop-color="#EBF2F7"/><stop offset="100%" stop-color="#B0C4D4"/></radialGradient></defs>
        <ellipse cx="60" cy="98" rx="40" ry="8.5" fill="none" stroke="rgba(255,255,255,0.8)" stroke-width="2.2"/>
        <ellipse cx="54" cy="84" rx="30" ry="15" fill="url(#${g}sl)" stroke="#7A93A8" stroke-width="2"/>
        <circle cx="80" cy="64" r="18" fill="url(#${g}sl)" stroke="#7A93A8" stroke-width="2"/>
        ${eye(85, 61, 3.2)}<circle cx="95" cy="66" r="3" fill="#3B4957"/>
      `, 'pose-swimming'),

      sleeping: (g) => svgWrap(`
        <defs><radialGradient id="${g}sl" cx="40%" cy="30%" r="70%"><stop offset="0%" stop-color="#EBF2F7"/><stop offset="100%" stop-color="#B0C4D4"/></radialGradient></defs>
        <ellipse cx="60" cy="105" rx="38" ry="7" fill="rgba(255,255,255,0.5)"/>
        <ellipse cx="52" cy="88" rx="28" ry="15" fill="url(#${g}sl)" stroke="#7A93A8" stroke-width="2"/>
        <circle cx="78" cy="82" r="17" fill="url(#${g}sl)" stroke="#7A93A8" stroke-width="2"/>
        ${sleepEyes(73, 85, 81)}
      `, 'pose-sleeping')
    },

    // ==================== L12 BAMBOO VALLEY ====================
    panda: {
      standing: (g) => svgWrap(`
        <ellipse cx="60" cy="108" rx="28" ry="6" fill="rgba(0,0,0,0.16)"/>
        <circle cx="40" cy="36" r="9" fill="#2F2F2F"/><circle cx="80" cy="36" r="9" fill="#2F2F2F"/>
        <ellipse cx="60" cy="84" rx="24" ry="22" fill="#FFFFFF" stroke="#CCCCCC" stroke-width="2"/>
        <path d="M36,74 Q60,82 84,74" fill="none" stroke="#2F2F2F" stroke-width="11" stroke-linecap="round"/>
        <ellipse cx="46" cy="102" rx="8" ry="5.5" fill="#2F2F2F"/><ellipse cx="74" cy="102" rx="8" ry="5.5" fill="#2F2F2F"/>
        <circle cx="60" cy="54" r="22" fill="#FFFFFF" stroke="#CCCCCC" stroke-width="2"/>
        <ellipse cx="49" cy="52" rx="6.5" ry="7.5" transform="rotate(-16 49 52)" fill="#2F2F2F"/>
        <ellipse cx="71" cy="52" rx="6.5" ry="7.5" transform="rotate(16 71 52)" fill="#2F2F2F"/>
        <circle cx="49" cy="51" r="2.2" fill="#FFFFFF"/><circle cx="71" cy="51" r="2.2" fill="#FFFFFF"/>
        <ellipse cx="60" cy="59" rx="4" ry="2.6" fill="#2F2F2F"/>
        <path d="M56,63 Q60,67 64,63" fill="none" stroke="#2F2F2F" stroke-width="2" stroke-linecap="round"/>
      `, 'pose-standing'),

      walking: (g) => svgWrap(`
        <ellipse cx="58" cy="108" rx="30" ry="6" fill="rgba(0,0,0,0.16)"/>
        <rect x="35" y="88" width="10" height="18" rx="5" transform="rotate(14 35 88)" fill="#2F2F2F"/>
        <rect x="64" y="88" width="10" height="18" rx="5" transform="rotate(-14 64 88)" fill="#2F2F2F"/>
        <ellipse cx="53" cy="79" rx="25" ry="17" fill="#FFFFFF" stroke="#CCCCCC" stroke-width="2"/>
        <circle cx="78" cy="54" r="19" fill="#FFFFFF" stroke="#CCCCCC" stroke-width="2"/>
        <circle cx="70" cy="38" r="7" fill="#2F2F2F"/>
        <ellipse cx="83" cy="52" rx="5.5" ry="6.5" fill="#2F2F2F"/><circle cx="84" cy="51" r="2" fill="#FFFFFF"/>
        <circle cx="95" cy="57" r="3" fill="#2F2F2F"/>
      `, 'pose-walking'),

      sleeping: (g) => svgWrap(`
        <ellipse cx="60" cy="106" rx="38" ry="7" fill="rgba(0,0,0,0.16)"/>
        <ellipse cx="52" cy="88" rx="29" ry="17" fill="#FFFFFF" stroke="#CCCCCC" stroke-width="2"/>
        <circle cx="78" cy="82" r="18" fill="#FFFFFF" stroke="#CCCCCC" stroke-width="2"/>
        <circle cx="67" cy="67" r="7" fill="#2F2F2F"/>
        <ellipse cx="73" cy="82" rx="5.5" ry="6.5" fill="#2F2F2F"/>
        <ellipse cx="86" cy="82" rx="5.5" ry="6.5" fill="#2F2F2F"/>
        <path d="M70,82 L76,82 M83,82 L89,82" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>
        <text x="90" y="54" font-size="13" font-weight="900" fill="#2A659E">Z</text>
      `, 'pose-sleeping')
    },

    monkey: {
      standing: (g) => svgWrap(`
        <defs><radialGradient id="${g}m" cx="40%" cy="30%" r="70%"><stop offset="0%" stop-color="#B87642"/><stop offset="100%" stop-color="#804A22"/></radialGradient></defs>
        <ellipse cx="60" cy="104" rx="34" ry="8" fill="rgba(255,255,255,0.5)"/>
        <ellipse cx="60" cy="84" rx="22" ry="18" fill="url(#${g}m)" stroke="#593012" stroke-width="2"/>
        <circle cx="36" cy="54" r="8" fill="#B87642" stroke="#593012" stroke-width="1.8"/><circle cx="36" cy="54" r="4.5" fill="#FFE0C2"/>
        <circle cx="84" cy="54" r="8" fill="#B87642" stroke="#593012" stroke-width="1.8"/><circle cx="84" cy="54" r="4.5" fill="#FFE0C2"/>
        <circle cx="60" cy="54" r="20" fill="url(#${g}m)" stroke="#593012" stroke-width="2"/>
        <ellipse cx="60" cy="59" rx="14" ry="11" fill="#FFE0C2"/>
        ${eye(52, 51, 3)}${eye(68, 51, 3)}
        <circle cx="46" cy="60" r="4" fill="#FF8FA3" opacity="0.72"/><circle cx="74" cy="60" r="4" fill="#FF8FA3" opacity="0.72"/>
        <path d="M55,62 Q60,66 65,62" fill="none" stroke="#593012" stroke-width="2" stroke-linecap="round"/>
      `, 'pose-swimming'),

      walking: (g) => svgWrap(`
        <defs><radialGradient id="${g}m" cx="40%" cy="30%" r="70%"><stop offset="0%" stop-color="#B87642"/><stop offset="100%" stop-color="#804A22"/></radialGradient></defs>
        <ellipse cx="60" cy="104" rx="36" ry="8" fill="rgba(255,255,255,0.55)"/>
        <ellipse cx="36" cy="70" rx="8" ry="14" transform="rotate(34 36 70)" fill="url(#${g}m)" stroke="#593012" stroke-width="1.8"/>
        <ellipse cx="84" cy="70" rx="8" ry="14" transform="rotate(-34 84 70)" fill="url(#${g}m)" stroke="#593012" stroke-width="1.8"/>
        <ellipse cx="60" cy="84" rx="22" ry="17" fill="url(#${g}m)" stroke="#593012" stroke-width="2"/>
        <circle cx="36" cy="52" r="8" fill="#B87642" stroke="#593012" stroke-width="1.8"/>
        <circle cx="84" cy="52" r="8" fill="#B87642" stroke="#593012" stroke-width="1.8"/>
        <circle cx="60" cy="52" r="20" fill="url(#${g}m)" stroke="#593012" stroke-width="2"/>
        <ellipse cx="60" cy="57" rx="14" ry="11" fill="#FFE0C2"/>
        ${eye(52, 49, 3)}${eye(68, 49, 3)}
        <circle cx="60" cy="60" r="3" fill="#593012"/>
      `, 'pose-walking'),

      sleeping: (g) => svgWrap(`
        <defs><radialGradient id="${g}m" cx="40%" cy="30%" r="70%"><stop offset="0%" stop-color="#B87642"/><stop offset="100%" stop-color="#804A22"/></radialGradient></defs>
        <ellipse cx="60" cy="104" rx="36" ry="8" fill="rgba(255,255,255,0.5)"/>
        <ellipse cx="60" cy="86" rx="24" ry="16" fill="url(#${g}m)" stroke="#593012" stroke-width="2"/>
        <circle cx="36" cy="58" r="8" fill="#B87642" stroke="#593012" stroke-width="1.8"/>
        <circle cx="84" cy="58" r="8" fill="#B87642" stroke="#593012" stroke-width="1.8"/>
        <circle cx="60" cy="58" r="20" fill="url(#${g}m)" stroke="#593012" stroke-width="2"/>
        <ellipse cx="60" cy="63" rx="14" ry="11" fill="#FFE0C2"/>
        ${sleepEyes(52, 68, 56)}
      `, 'pose-sleeping')
    },

    deer: {
      standing: (g) => svgWrap(`
        <defs><radialGradient id="${g}d" cx="40%" cy="30%" r="70%"><stop offset="0%" stop-color="#E6A463"/><stop offset="100%" stop-color="#B86B2B"/></radialGradient></defs>
        <ellipse cx="60" cy="108" rx="28" ry="6" fill="rgba(0,0,0,0.16)"/>
        <rect x="46" y="86" width="7" height="22" rx="3.5" fill="#B86B2B"/>
        <rect x="67" y="86" width="7" height="22" rx="3.5" fill="#B86B2B"/>
        <ellipse cx="60" cy="80" rx="20" ry="18" fill="url(#${g}d)" stroke="#854514" stroke-width="2"/>
        <circle cx="51" cy="77" r="3" fill="#FFF3D6"/><circle cx="68" cy="82" r="2.8" fill="#FFF3D6"/><circle cx="60" cy="72" r="2.5" fill="#FFF3D6"/>
        <path d="M48,30 L42,16 M45,22 L51,18" stroke="#8C5327" stroke-width="3" stroke-linecap="round"/>
        <path d="M72,30 L78,16 M75,22 L69,18" stroke="#8C5327" stroke-width="3" stroke-linecap="round"/>
        <ellipse cx="38" cy="40" rx="8" ry="4.5" transform="rotate(-24 38 40)" fill="url(#${g}d)" stroke="#854514" stroke-width="1.8"/>
        <ellipse cx="82" cy="40" rx="8" ry="4.5" transform="rotate(24 82 40)" fill="url(#${g}d)" stroke="#854514" stroke-width="1.8"/>
        <circle cx="60" cy="48" r="18" fill="url(#${g}d)" stroke="#854514" stroke-width="2"/>
        <ellipse cx="60" cy="54" rx="10" ry="7" fill="#FFE6C7"/>
        ${eye(52, 46, 3)}${eye(68, 46, 3)}
        <ellipse cx="60" cy="52" rx="3.2" ry="2.2" fill="#3E2010"/>
      `, 'pose-standing'),

      walking: (g) => svgWrap(`
        <defs><radialGradient id="${g}d" cx="40%" cy="30%" r="70%"><stop offset="0%" stop-color="#E6A463"/><stop offset="100%" stop-color="#B86B2B"/></radialGradient></defs>
        <ellipse cx="58" cy="108" rx="30" ry="6" fill="rgba(0,0,0,0.16)"/>
        <rect x="38" y="84" width="7" height="23" rx="3.5" transform="rotate(18 38 84)" fill="#B86B2B"/>
        <rect x="65" y="84" width="7" height="23" rx="3.5" transform="rotate(-18 65 84)" fill="#B86B2B"/>
        <ellipse cx="54" cy="77" rx="22" ry="15" fill="url(#${g}d)" stroke="#854514" stroke-width="2"/>
        <circle cx="46" cy="75" r="2.8" fill="#FFF3D6"/><circle cx="58" cy="80" r="2.8" fill="#FFF3D6"/>
        <path d="M76,30 L74,16 M75,23 L82,19" stroke="#8C5327" stroke-width="3" stroke-linecap="round"/>
        <circle cx="78" cy="47" r="16" fill="url(#${g}d)" stroke="#854514" stroke-width="2"/>
        ${eye(84, 44, 3)}<circle cx="94" cy="49" r="2.8" fill="#3E2010"/>
      `, 'pose-walking'),

      sleeping: (g) => svgWrap(`
        <defs><radialGradient id="${g}d" cx="40%" cy="30%" r="70%"><stop offset="0%" stop-color="#E6A463"/><stop offset="100%" stop-color="#B86B2B"/></radialGradient></defs>
        <ellipse cx="60" cy="106" rx="36" ry="6.5" fill="rgba(0,0,0,0.16)"/>
        <ellipse cx="52" cy="88" rx="26" ry="15" fill="url(#${g}d)" stroke="#854514" stroke-width="2"/>
        <circle cx="45" cy="86" r="2.8" fill="#FFF3D6"/><circle cx="57" cy="90" r="2.8" fill="#FFF3D6"/>
        <circle cx="78" cy="81" r="17" fill="url(#${g}d)" stroke="#854514" stroke-width="2"/>
        ${sleepEyes(73, 85, 80)}
      `, 'pose-sleeping')
    }
  });
})();
