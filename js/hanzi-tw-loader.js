window.HanziTaiwanLoader = (() => {
  const LOCAL_MOE_DIR = './data/moe';
  const RAW_MOE_URL = 'https://raw.githubusercontent.com/g0v/zh-stroke-data/master/json';
  const DATA_URL = 'https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0';
  const CACHE = new Map();

  function toHex4(char) {
    return char.charCodeAt(0).toString(16).padStart(4, '0').toLowerCase();
  }

  function convertMoeToHanziWriter(moeStrokes) {
    if (!Array.isArray(moeStrokes) || moeStrokes.length === 0) {
      throw new Error('Invalid MOE stroke payload');
    }
    const hx = (x) => Math.round(x / 2);
    const hy = (y) => Math.round(900 - y / 2);
    const strokes = [];
    const medians = [];

    moeStrokes.forEach((st) => {
      const parts = [];
      (st.outline || []).forEach((cmd) => {
        if (cmd.type === 'M' || cmd.type === 'L') {
          parts.push(`${cmd.type} ${hx(cmd.x)} ${hy(cmd.y)}`);
        } else if (cmd.type === 'Q') {
          parts.push(`Q ${hx(cmd.begin.x)} ${hy(cmd.begin.y)} ${hx(cmd.end.x)} ${hy(cmd.end.y)}`);
        } else if (cmd.type === 'C') {
          parts.push(`C ${hx(cmd.begin.x)} ${hy(cmd.begin.y)} ${hx(cmd.mid.x)} ${hy(cmd.mid.y)} ${hx(cmd.end.x)} ${hy(cmd.end.y)}`);
        }
      });
      strokes.push(`${parts.join(' ')} Z`);

      const track = Array.isArray(st.track)
        ? st.track.map((pt) => [hx(pt.x), hy(pt.y)])
        : [[450, 450], [450, 450]];
      if (track.length === 1) track.push([...track[0]]);
      medians.push(track);
    });

    return { strokes, medians };
  }

  // Official Taiwan MOE (教育部國字標準字體) 4-stroke grass radical 「艹」 template:
  // Stroke order: 1. 左豎 (↓) -> 2. 左橫 (→) -> 3. 右橫 (→) -> 4. 右豎 (↓)
  const TW_GRASS_TEMPLATE = {
    strokes: [
      'M 433 753 Q 429 784 427 807 Q 428 826 408 831 Q 369 849 349 840 Q 331 830 347 813 Q 375 783 386 747 L 396 713 Q 411 664 423 651 Q 436 641 440 653 Q 443 665 437 724 L 433 753 Z',
      'M 437 724 Q 446 727 456 729 Q 469 730 487 740 Q 494 744 492 751 Q 491 757 478 760 Q 457 759 433 753 L 386 747 Q 323 740 244 727 Q 204 728 181 727 Q 171 728 169 724 Q 166 717 173 707 Q 186 692 213 681 Q 229 671 246 676 Q 318 694 396 713 L 437 724 Z',
      'M 614 734 Q 627 733 644 735 Q 752 751 835 735 Q 848 734 854 741 Q 858 751 848 764 Q 806 803 724 785 Q 682 781 632 774 L 581 769 Q 575 770 569 769 Q 544 768 561 754 Q 568 750 575 744 L 614 734 Z',
      'M 632 774 Q 635 789 659 828 Q 672 841 663 851 Q 653 867 620 884 Q 605 893 589 885 Q 579 879 586 869 Q 596 844 581 769 L 575 744 Q 557 689 558 669 Q 559 657 573 664 Q 588 676 614 734 L 632 774 Z'
    ],
    medians: [
      [[354, 826], [396, 802], [431, 655]],
      [[176, 720], [200, 708], [247, 702], [483, 748]],
      [[563, 763], [585, 755], [635, 753], [771, 767], [810, 762], [845, 747]],
      [[593, 876], [607, 869], [625, 836], [568, 673]]
    ],
    bbox: { minX: 176, maxX: 845, minY: 655, maxY: 876 }
  };

  // All 15 characters with grass component (艹) across Grade 2 & Grade 4
  const TAIWAN_GRASS_PATCHES = {
    // Group 1: already 4 strokes ([左豎, 左橫, 右豎, 右橫]) -> swap strokes 2 & 3 -> [左豎, 左橫, 右橫, 右豎]
    '華': { type: 'swap23', start: 0 },
    '蘿': { type: 'swap23', start: 0 },
    '蔔': { type: 'swap23', start: 0 },
    '歡': { type: 'swap23', start: 0 },
    '邁': { type: 'swap23', start: 0 },
    '謊': { type: 'swap23', start: 7 },
    // Group 2: 3-stroke PRC 艹 ([橫, 豎, 豎]) -> replace with 4-stroke Taiwan MOE 艹 ([左豎, 左橫, 右橫, 右豎])
    '薄': { type: 'replace3to4', start: 0 },
    '芝': { type: 'replace3to4', start: 0 },
    '蘑': { type: 'replace3to4', start: 0 },
    '菇': { type: 'replace3to4', start: 0 },
    '菜': { type: 'replace3to4', start: 0 },
    '蒸': { type: 'replace3to4', start: 0 },
    '苔': { type: 'replace3to4', start: 0 },
    '蔬': { type: 'replace3to4', start: 0 },
    '塔': { type: 'replace3to4', start: 3 },
    '慌': { type: 'replace3to4', start: 3 }
  };

  function getMediansBbox(mediansList) {
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    mediansList.forEach((med) => {
      med.forEach(([x, y]) => {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      });
    });
    return { minX, maxX, minY, maxY };
  }

  function transformSvgPath(pathStr, sx, sy, tx, ty) {
    const tokens = pathStr.match(/[A-Za-z]|-?\d+(?:\.\d+)?/g);
    if (!tokens) return pathStr;
    const out = [];
    let isX = true;
    for (let i = 0; i < tokens.length; i += 1) {
      const tk = tokens[i];
      if (/^[A-Za-z]$/.test(tk)) {
        out.push(tk);
        isX = true;
      } else {
        const val = parseFloat(tk);
        const mapped = isX ? (val * sx + tx) : (val * sy + ty);
        out.push(String(Math.round(mapped)));
        isX = !isX;
      }
    }
    return out.join(' ');
  }

  function transformMedians(medians, sx, sy, tx, ty) {
    return medians.map((med) => med.map(([x, y]) => [
      Math.round(x * sx + tx),
      Math.round(y * sy + ty)
    ]));
  }

  function patchCharData(char, raw) {
    const rule = TAIWAN_GRASS_PATCHES[char];
    if (!rule || !raw || !Array.isArray(raw.strokes) || !Array.isArray(raw.medians)) {
      return raw;
    }

    const strokes = [...raw.strokes];
    const medians = raw.medians.map((m) => m.map((pt) => [...pt]));
    const st = rule.start || 0;

    if (rule.type === 'swap23' && strokes.length > st + 3) {
      [strokes[st + 2], strokes[st + 3]] = [strokes[st + 3], strokes[st + 2]];
      [medians[st + 2], medians[st + 3]] = [medians[st + 3], medians[st + 2]];
      return { ...raw, strokes, medians };
    }

    if (rule.type === 'replace3to4' && strokes.length >= st + 3) {
      const targetBbox = getMediansBbox(medians.slice(st, st + 3));
      const tplBbox = TW_GRASS_TEMPLATE.bbox;
      const tplW = Math.max(1, tplBbox.maxX - tplBbox.minX);
      const tplH = Math.max(1, tplBbox.maxY - tplBbox.minY);
      const tgtW = Math.max(1, targetBbox.maxX - targetBbox.minX);
      const tgtH = Math.max(1, targetBbox.maxY - targetBbox.minY);

      const sx = tgtW / tplW;
      const sy = tgtH / tplH;
      const tx = targetBbox.minX - tplBbox.minX * sx;
      const ty = targetBbox.minY - tplBbox.minY * sy;

      const patchedStrokes = TW_GRASS_TEMPLATE.strokes.map((s) => transformSvgPath(s, sx, sy, tx, ty));
      const patchedMedians = TW_GRASS_TEMPLATE.medians.map((m) => transformMedians([m], sx, sy, tx, ty)[0]);

      strokes.splice(st, 3, ...patchedStrokes);
      medians.splice(st, 3, ...patchedMedians);
      return { ...raw, strokes, medians };
    }

    return raw;
  }

  function medianLength(med) {
    if (!Array.isArray(med) || med.length < 2) return 0;
    let total = 0;
    for (let i = 1; i < med.length; i += 1) {
      const dx = (Number(med[i][0]) || 0) - (Number(med[i - 1][0]) || 0);
      const dy = (Number(med[i][1]) || 0) - (Number(med[i - 1][1]) || 0);
      total += Math.hypot(dx, dy);
    }
    return total;
  }

  function isDuplicateStroke(pathA, medA, pathB, medB) {
    if (pathA && pathB && pathA === pathB) return true;
    if (!Array.isArray(medA) || medA.length < 2 || !Array.isArray(medB) || medB.length < 2) return false;
    const a0 = medA[0];
    const a1 = medA[medA.length - 1];
    const b0 = medB[0];
    const b1 = medB[medB.length - 1];
    const dSame0 = Math.hypot((a0[0] || 0) - (b0[0] || 0), (a0[1] || 0) - (b0[1] || 0));
    const dSame1 = Math.hypot((a1[0] || 0) - (b1[0] || 0), (a1[1] || 0) - (b1[1] || 0));
    const dRev0 = Math.hypot((a0[0] || 0) - (b1[0] || 0), (a0[1] || 0) - (b1[1] || 0));
    const dRev1 = Math.hypot((a1[0] || 0) - (b0[0] || 0), (a1[1] || 0) - (b0[1] || 0));
    return (dSame0 < 45 && dSame1 < 45) || (dRev0 < 45 && dRev1 < 45);
  }

  function cleanMedianPoints(med) {
    if (!Array.isArray(med)) return [];
    const cleaned = [];
    for (let i = 0; i < med.length; i += 1) {
      const pt = med[i];
      if (!Array.isArray(pt) || pt.length < 2) continue;
      const x = Number(pt[0]);
      const y = Number(pt[1]);
      if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
      if (cleaned.length > 0 && cleaned[cleaned.length - 1][0] === x && cleaned[cleaned.length - 1][1] === y) continue;
      cleaned.push([x, y]);
    }
    return cleaned;
  }

  function sanitizeStrokeData(raw) {
    if (!raw || !Array.isArray(raw.strokes) || !Array.isArray(raw.medians)) {
      return raw;
    }
    const count = Math.min(raw.strokes.length, raw.medians.length);
    const outStrokes = [];
    const outMedians = [];
    for (let i = 0; i < count; i += 1) {
      const st = raw.strokes[i];
      const med = cleanMedianPoints(raw.medians[i]);
      if (med.length < 2) continue;
      if (count > 1 && medianLength(med) < 8) continue;
      let dup = false;
      for (let j = 0; j < outStrokes.length; j += 1) {
        if (isDuplicateStroke(st, med, outStrokes[j], outMedians[j])) {
          dup = true;
          break;
        }
      }
      if (dup) continue;
      outStrokes.push(st);
      outMedians.push(med);
    }
    if (outStrokes.length === 0) return raw;
    return { ...raw, strokes: outStrokes, medians: outMedians };
  }

  function getCharData(char) {
    if (CACHE.has(char)) {
      return Promise.resolve(CACHE.get(char));
    }
    const hex = toHex4(char);
    const localUrl = `${LOCAL_MOE_DIR}/${hex}.json?v=66`;
    return fetch(localUrl)
      .then((res) => {
        if (!res.ok) throw new Error(`Local MOE HTTP ${res.status}`);
        return res.json();
      })
      .then((json) => {
        if (!json || !Array.isArray(json.strokes) || !Array.isArray(json.medians)) {
          throw new Error('Malformed local MOE data');
        }
        const cleaned = sanitizeStrokeData(json);
        CACHE.set(char, cleaned);
        return cleaned;
      })
      .catch(() =>
        fetch(`${RAW_MOE_URL}/${hex}.json`)
          .then((res) => {
            if (!res.ok) throw new Error(`Raw MOE HTTP ${res.status}`);
            return res.json();
          })
          .then((moeJson) => {
            const converted = sanitizeStrokeData(convertMoeToHanziWriter(moeJson));
            CACHE.set(char, converted);
            return converted;
          })
      )
      .catch(() =>
        fetch(`${DATA_URL}/${encodeURIComponent(char)}.json`)
          .then((res) => {
            if (!res.ok) throw new Error(`CDN HTTP ${res.status}`);
            return res.json();
          })
          .then((json) => {
            const patched = sanitizeStrokeData(patchCharData(char, json));
            CACHE.set(char, patched);
            return patched;
          })
      );
  }

  function load(char, onComplete, onError) {
    getCharData(char)
      .then((data) => {
        if (typeof onComplete === 'function') onComplete(data);
      })
      .catch((err) => {
        if (typeof onError === 'function') onError(err);
      });
  }

  function removeFreehandOverlay(containerEl) {
    if (!containerEl) return;
    containerEl.querySelectorAll('.freehand-overlay-svg').forEach((n) => n.remove());
  }

  function mountFreehandOverlay(containerEl, color = '#2E8B74') {
    if (!containerEl) return null;
    removeFreehandOverlay(containerEl);
    const w = Math.max(120, containerEl.clientWidth || 300);
    const h = Math.max(120, containerEl.clientHeight || 300);
    const strokeWidth = Math.max(12, Math.round(w * 0.048));
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('class', 'freehand-overlay-svg');
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);

    let drawing = false;
    let activePath = null;
    let dStr = '';
    const toLocal = (ev) => {
      const r = svg.getBoundingClientRect();
      const x = ((ev.clientX - r.left) / Math.max(1, r.width)) * w;
      const y = ((ev.clientY - r.top) / Math.max(1, r.height)) * h;
      return `${Math.round(x * 10) / 10} ${Math.round(y * 10) / 10}`;
    };

    svg.addEventListener('pointerdown', (ev) => {
      if (ev.button !== undefined && ev.button !== 0 && ev.pointerType === 'mouse') return;
      ev.preventDefault();
      if (svg.setPointerCapture) {
        try { svg.setPointerCapture(ev.pointerId); } catch (_) {}
      }
      drawing = true;
      dStr = `M ${toLocal(ev)}`;
      activePath = document.createElementNS(ns, 'path');
      activePath.setAttribute('fill', 'none');
      activePath.setAttribute('stroke', color);
      activePath.setAttribute('stroke-width', String(strokeWidth));
      activePath.setAttribute('stroke-linecap', 'round');
      activePath.setAttribute('stroke-linejoin', 'round');
      activePath.setAttribute('d', dStr);
      svg.appendChild(activePath);
    });

    svg.addEventListener('pointermove', (ev) => {
      if (!drawing || !activePath) return;
      ev.preventDefault();
      dStr += ` L ${toLocal(ev)}`;
      activePath.setAttribute('d', dStr);
    });

    const endStroke = (ev) => {
      if (!drawing) return;
      drawing = false;
      activePath = null;
      if (ev && ev.pointerId !== undefined && svg.releasePointerCapture) {
        try { svg.releasePointerCapture(ev.pointerId); } catch (_) {}
      }
    };
    svg.addEventListener('pointerup', endStroke);
    svg.addEventListener('pointercancel', endStroke);
    containerEl.appendChild(svg);
    return svg;
  }

  return {
    load,
    getCharData,
    sanitizeStrokeData,
    mountFreehandOverlay,
    removeFreehandOverlay,
    TAIWAN_GRASS_PATCHES
  };
})();
