window.TownJigsaw = (() => {
  const PANO_W = 3888;
  const PANO_H = 768;
  const SINGLE_CROP_W = 1228; // 16:10 complete full-height rectangular scene
  const MURAL_CROP_W = 1376;  // 16:9 rich landmark scene (windmills, waterfalls, treehouses, observatory)
  const RUN_WIDTH_TABLE = {
    1: SINGLE_CROP_W,
    2: 1840,
    3: 2400,
    4: 2920,
    5: 3400,
    6: PANO_W
  };

  function getTownImageUrl(gradeNum) {
    const g = Math.min(6, Math.max(1, Number(gradeNum) || 4));
    return `./images/town/pano-g${g}.jpg?v=81`;
  }

  function getMuralGridDims(count) {
    const n = Math.max(1, Number(count) || 1);
    if (n >= 11) return { rows: 3, cols: 4, aspect: (4 * SINGLE_CROP_W) / (3 * PANO_H) };
    if (n === 10) return { rows: 2, cols: 5, aspect: (5 * SINGLE_CROP_W) / (2 * PANO_H) };
    if (n === 9) return { rows: 3, cols: 3, aspect: (3 * SINGLE_CROP_W) / (3 * PANO_H) };
    if (n >= 7) return { rows: 2, cols: 4, aspect: (4 * SINGLE_CROP_W) / (2 * PANO_H) };
    if (n >= 5) return { rows: 2, cols: 3, aspect: (3 * SINGLE_CROP_W) / (2 * PANO_H) };
    if (n === 4) return { rows: 2, cols: 2, aspect: (2 * SINGLE_CROP_W) / (2 * PANO_H) };
    return { rows: 1, cols: n, aspect: (n * SINGLE_CROP_W) / PANO_H };
  }

  function computeSingleLessonCrop(idx, totalLessons) {
    const n = Math.max(1, Number(totalLessons) || 12);
    const norm = n <= 1 ? 0 : Math.min(1, Math.max(0, (Number(idx) || 0) / (n - 1)));
    const cropX = Math.round(norm * Math.max(0, PANO_W - SINGLE_CROP_W));
    return {
      cropX,
      cropY: 0,
      cropW: SINGLE_CROP_W,
      cropH: PANO_H,
      aspect: SINGLE_CROP_W / PANO_H
    };
  }

  function getGridDims(totalLessons) {
    return getMuralGridDims(Math.max(1, Number(totalLessons) || 12));
  }

  function clusterAdjacentLessons(selectedIndices, totalLessons, maxPerRun = 4) {
    const n = Math.max(1, Number(totalLessons) || 12);
    const clean = Array.from(new Set(
      (selectedIndices || []).map((v) => Number(v)).filter((v) => Number.isInteger(v) && v >= 0 && v < n)
    )).sort((a, b) => a - b);

    const runs = [];
    clean.forEach((idx) => {
      const last = runs[runs.length - 1];
      if (last && idx === last[last.length - 1] + 1 && last.length < maxPerRun) {
        last.push(idx);
      } else {
        runs.push([idx]);
      }
    });

    return runs.map((indices) => computeRunCrop(indices, n));
  }

  function computeRunCrop(indices, totalLessons) {
    const n = Math.max(1, Number(totalLessons) || 12);
    const m = indices.length;
    const cropW = Math.min(PANO_W, RUN_WIDTH_TABLE[m] || PANO_W);
    const a = indices[0];
    const b = indices[m - 1];
    const midNorm = n <= 1 ? 0 : ((a + b) / 2) / (n - 1);
    const maxOffset = Math.max(0, PANO_W - cropW);
    const cropX = Math.max(0, Math.min(maxOffset, Math.round(midNorm * maxOffset)));

    return {
      indices,
      cropX,
      cropW,
      cropH: PANO_H,
      aspect: cropW / PANO_H
    };
  }

  function escapeAttr(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function formatLessonSpan(indices, allLessons) {
    const nums = indices
      .map((i) => (allLessons[i] ? Number(allLessons[i].num) : i + 1))
      .sort((a, b) => a - b);
    if (nums.length === 0) return '';
    if (nums.length === 1) return `第 ${nums[0]} 課`;
    let isContig = true;
    for (let i = 1; i < nums.length; i += 1) {
      if (nums[i] !== nums[i - 1] + 1) {
        isContig = false;
        break;
      }
    }
    if (isContig) return `第 ${nums[0]}～${nums[nums.length - 1]} 課`;
    return `第 ${nums.join('、')} 課`;
  }

  function formatRunSummary(runs, allLessons) {
    if (!Array.isArray(runs) || runs.length === 0) return '';
    if (runs.length === 1) {
      const m = runs[0].indices.length;
      if (m <= 1) return '';
      return `🖼️ 相鄰的 ${m} 課（${formatLessonSpan(runs[0].indices, allLessons)}）已並聯成一幅完整連續全景！`;
    }
    const parts = runs.map((r) => {
      const span = formatLessonSpan(r.indices, allLessons);
      return r.indices.length > 1 ? `相鄰並聯（${span}）` : `獨立完整景（${span}）`;
    });
    return `🖼️ 依課次相鄰位置並聯：${parts.join(' ＋ ')}（不連續課次分開呈現完整畫面）`;
  }

  function formatGridSummary(indices, allLessons) {
    const clean = Array.isArray(indices) ? indices : [];
    if (clean.length <= 1) return '';
    const { rows, cols } = getMuralGridDims(clean.length);
    const span = formatLessonSpan(clean, allLessons);
    return `🖼️ 已將所選 ${clean.length} 課（${span}）拼成一幅 ${rows}×${cols} 完整動物城鎮全景圖！（點任意區域切換課次，點 🔍 放大單課）`;
  }

  function mountPanoSvgOnly(containerEl, svgClass, gradeNum, cropX, cropY, cropW, cropH, prepend = false) {
    const panoUrl = getTownImageUrl(gradeNum);
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('class', svgClass);
    svg.setAttribute('viewBox', `${cropX} ${cropY} ${cropW} ${cropH}`);
    svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    svg.setAttribute('xmlns', svgNS);

    const img = document.createElementNS(svgNS, 'image');
    img.setAttribute('class', 'pano-static-img');
    img.setAttribute('href', panoUrl);
    img.setAttribute('x', '0');
    img.setAttribute('y', '0');
    img.setAttribute('width', String(PANO_W));
    img.setAttribute('height', String(PANO_H));
    img.setAttribute('preserveAspectRatio', 'none');
    svg.appendChild(img);

    if (window.LivingScene && typeof window.LivingScene.buildPanoramaPropsSvg === 'function') {
      svg.appendChild(window.LivingScene.buildPanoramaPropsSvg(gradeNum));
    }
    if (prepend && containerEl.firstChild) {
      containerEl.insertBefore(svg, containerEl.firstChild);
    } else {
      containerEl.appendChild(svg);
    }
    return { svg, panoUrl };
  }

  function mountPanoSvgStage(containerEl, svgClass, gradeNum, cropX, cropY, cropW, cropH) {
    // Support legacy 5-arg call (gradeNum, cropX, cropW, cropH) defensively
    if (arguments.length === 6) {
      cropH = cropW;
      cropW = cropY;
      cropY = 0;
    }
    const { panoUrl } = mountPanoSvgOnly(containerEl, svgClass, gradeNum, cropX, cropY, cropW, cropH, false);

    if (window.LivingScene && typeof window.LivingScene.attachPanorama === 'function') {
      window.LivingScene.attachPanorama(containerEl, {
        gradeNum,
        imageUrl: panoUrl,
        cropX,
        cropY,
        cropW,
        cropH
      });
    }
  }

  const LEGACY_FALLBACK_SLOTS = [
    { x: 26, y: 74 },
    { x: 74, y: 74 },
    { x: 48, y: 78 },
    { x: 18, y: 70 },
    { x: 82, y: 70 },
    { x: 60, y: 72 }
  ];

  function resolveAnimalMeta(les, animalId) {
    const localMatch = les && Array.isArray(les.animals)
      ? les.animals.find((a) => a.id === animalId)
      : null;
    if (localMatch) return localMatch;
    const globalMap = window.FARM_DATA && window.FARM_DATA.allAnimalsById;
    if (globalMap && globalMap[animalId]) return globalMap[animalId];
    if (window.CurriculumLoader && typeof window.CurriculumLoader.getAllSpeciesMap === 'function') {
      const m = window.CurriculumLoader.getAllSpeciesMap();
      if (m && m[animalId]) return m[animalId];
    }
    return {
      id: animalId || 'rabbit',
      name: '動物夥伴',
      emoji: '🐾',
      favFoodId: '',
      happyText: '謝謝你照顧我！',
      poseLabels: { standing: '站著', walking: '散步中', sleeping: '睡覺中' }
    };
  }

  function appendAdoptedAnimals(animalsLayer, les, adopted, tileName, isCompact, renderAnimalHtml, onClickAnimal) {
    const handledIds = new Set();
    const groups = [];
    (les.animals || []).forEach((animal) => {
      handledIds.add(animal.id);
      const residents = adopted.filter((entry) => entry.animalId === animal.id);
      if (residents.length > 0) {
        groups.push({ animal, residents, slots: (les.zoneSlots && les.zoneSlots[animal.id]) || LEGACY_FALLBACK_SLOTS });
      }
    });
    // Fallback for legacy saves adopted under prior world-to-grade assignments
    adopted.forEach((entry) => {
      if (!handledIds.has(entry.animalId)) {
        handledIds.add(entry.animalId);
        const animal = resolveAnimalMeta(les, entry.animalId);
        const residents = adopted.filter((e) => e.animalId === entry.animalId);
        groups.push({ animal, residents, slots: LEGACY_FALLBACK_SLOTS });
      }
    });

    groups.forEach(({ animal, residents, slots }) => {
      residents.forEach((entry, rIdx) => {
        const baseSlot = slots[rIdx % slots.length];
        const cycle = Math.floor(rIdx / slots.length);
        const posX = Math.min(90, Math.max(10, baseSlot.x + (cycle % 2 === 0 ? cycle * 3 : -cycle * 3)));
        const posY = Math.min(86, Math.max(54, baseSlot.y + cycle * 2.5));
        const talentLv = Math.min(3, Math.max(0, Number(entry.talentLevel) || 0));

        const sprite = document.createElement('button');
        sprite.type = 'button';
        sprite.className = `scenic-animal-sprite ${isCompact ? 'pano-animal-compact' : ''} ${talentLv >= 3 ? 'talent-king' : ''}`.trim();
        sprite.style.left = `${posX}%`;
        sprite.style.top = `${posY}%`;
        sprite.dataset.uid = entry.uid;
        sprite.dataset.animalId = animal.id;
        sprite.dataset.animalName = animal.name || '小夥伴';
        sprite.dataset.tileName = tileName;
        sprite.dataset.baseX = String(posX);
        sprite.dataset.baseY = String(posY);
        sprite.dataset.initialPose = entry.pose || 'standing';
        sprite.dataset.hearts = String(entry.hearts || 1);
        sprite.dataset.talentLv = String(talentLv);
        sprite.title = `${tileName}・${animal.name}`;
        const giftHtml = entry.equippedDecorEmoji
          ? `<span class="${entry.equippedDecorId === 'crown' ? 'sprite-crown' : 'sprite-gift-badge'}" title="${escapeAttr(entry.equippedDecorName || '動物裝飾')}">${entry.equippedDecorEmoji}</span>`
          : '';
        sprite.innerHTML = `
          ${giftHtml}
          <div class="sprite-body">${renderAnimalHtml(animal.id, entry.pose, talentLv)}</div>
          <span class="sprite-tag">❤️${entry.hearts || 1}${talentLv > 0 ? ` ★${talentLv}` : ''}</span>
        `;
        if (onClickAnimal) {
          sprite.addEventListener('click', (e) => {
            e.stopPropagation();
            onClickAnimal(les, animal, entry, sprite);
          });
        }
        animalsLayer.appendChild(sprite);
      });
    });

    if (window.AnimalRoam && typeof window.AnimalRoam.attachLayer === 'function') {
      window.AnimalRoam.attachLayer(animalsLayer, { isCompact });
    }
  }

  function buildLessonZoneCol(opts) {
    const {
      les, idx, rowPos, colPos, townTiles, activeLessonId, showChrome, isCompact,
      isSelected = true, interactiveSelect = false,
      getLessonSave, renderAnimalHtml, onSelectLesson, onZoomLesson, onClickAnimal
    } = opts;
    const save = getLessonSave(les.id);
    const adopted = isSelected ? (save.adopted || []) : [];
    const mastered = save.masteredChars || [];
    const totalChars = (les.characters || []).length;
    const tileName = townTiles[idx] || les.worldName || `第${les.num}區`;
    const isActive = les.id === activeLessonId;

    const col = document.createElement('div');
    col.className = `pano-zone-col ${isActive ? 'is-active' : ''} ${isSelected ? 'is-selected-cell' : 'is-unselected-cell'} ${colPos > 0 ? 'has-hairline' : ''} ${rowPos > 0 ? 'has-top-hairline' : ''}`.trim();
    col.dataset.lessonId = les.id;
    col.dataset.lessonNum = String(les.num);
    if (interactiveSelect) {
      col.title = `第 ${les.num} 課・${tileName}${les.title ? `〈${les.title}〉` : ''}`;
    }

    if (showChrome) {
      const head = document.createElement('div');
      head.className = 'pano-zone-head';
      head.innerHTML = `
        <span class="pano-zone-badge">第 ${les.num} 課・${escapeAttr(tileName)}</span>
        <button type="button" class="pano-zone-zoom" title="單獨放大第 ${les.num} 課">🔍</button>
      `;
      const zoomBtn = head.querySelector('.pano-zone-zoom');
      if (zoomBtn && onZoomLesson) {
        zoomBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          onZoomLesson(les);
        });
      }
      col.appendChild(head);
    }

    const animalsLayer = document.createElement('div');
    animalsLayer.className = 'pano-zone-animals';
    if (adopted.length > 0) {
      appendAdoptedAnimals(animalsLayer, les, adopted, tileName, isCompact, renderAnimalHtml, onClickAnimal);
    }
    col.appendChild(animalsLayer);

    if (showChrome) {
      const foot = document.createElement('div');
      foot.className = 'pano-zone-foot';
      foot.innerHTML = `<span>🐾 ${adopted.length} 隻</span><span>✍️ ${mastered.length}/${totalChars}</span>`;
      col.appendChild(foot);
    }

    if (onSelectLesson && (showChrome || interactiveSelect)) {
      col.addEventListener('click', () => onSelectLesson(les));
    }

    return col;
  }

  function createPanoRunElement(opts) {
    if (window.LivingScene && typeof window.LivingScene.pruneDetached === 'function') {
      window.LivingScene.pruneDetached();
    }
    if (window.AnimalRoam && typeof window.AnimalRoam.pruneDetached === 'function') {
      window.AnimalRoam.pruneDetached();
    }
    const {
      run,
      allLessons = [],
      gradeNum = 4,
      townTiles = [],
      activeLessonId = '',
      mode = 'care-multi',
      getLessonSave = () => ({ adopted: [], masteredChars: [] }),
      renderAnimalHtml = () => '',
      onSelectLesson = null,
      onZoomLesson = null,
      onClickAnimal = null
    } = opts;

    const { indices, cropX, cropW, cropH, aspect } = run;
    const card = document.createElement('div');
    card.className = `pano-run-card mode-${mode}`;
    card.style.aspectRatio = `${aspect.toFixed(4)}`;
    card.dataset.runCount = String(indices.length);
    card.dataset.runLessons = indices
      .map((i) => (allLessons[i] ? allLessons[i].num : i + 1))
      .join(',');

    mountPanoSvgStage(card, 'pano-run-svg', gradeNum, cropX, 0, cropW, cropH);

    const overlay = document.createElement('div');
    overlay.className = 'pano-zones-overlay';
    overlay.style.gridTemplateColumns = `repeat(${indices.length}, minmax(0, 1fr))`;

    const isMulti = mode === 'care-multi';
    const isCompact = isMulti && indices.length >= 2;
    indices.forEach((idx, colPos) => {
      const les = allLessons[idx];
      if (!les) return;
      overlay.appendChild(buildLessonZoneCol({
        les,
        idx,
        rowPos: 0,
        colPos,
        townTiles,
        activeLessonId,
        showChrome: isMulti,
        isCompact,
        getLessonSave,
        renderAnimalHtml,
        onSelectLesson,
        onZoomLesson,
        onClickAnimal
      }));
    });

    card.appendChild(overlay);
    return card;
  }

  function createGridMuralElement(opts) {
    if (window.LivingScene && typeof window.LivingScene.pruneDetached === 'function') {
      window.LivingScene.pruneDetached();
    }
    if (window.AnimalRoam && typeof window.AnimalRoam.pruneDetached === 'function') {
      window.AnimalRoam.pruneDetached();
    }
    const {
      indices = [],
      allLessons = [],
      gradeNum = 4,
      townTiles = [],
      activeLessonId = '',
      isSingleFocus = false,
      getLessonSave = () => ({ adopted: [], masteredChars: [] }),
      renderAnimalHtml = () => '',
      onSelectLesson = null,
      onZoomLesson = null,
      onClickAnimal = null
    } = opts;

    const totalCount = Math.max(1, allLessons.length || 12);
    const cleanIndices = Array.from(new Set(
      indices.map((v) => Number(v)).filter((v) => Number.isInteger(v) && v >= 0 && v < allLessons.length)
    )).sort((a, b) => a - b);
    if (cleanIndices.length === 0 && allLessons.length > 0) {
      cleanIndices.push(0);
    }

    const singleMode = Boolean(isSingleFocus) || cleanIndices.length <= 1;

    if (singleMode) {
      const targetIdx = cleanIndices[0] || 0;
      const crop = computeSingleLessonCrop(targetIdx, totalCount);
      const card = document.createElement('div');
      card.className = 'pano-run-card mode-care-single mode-care-grid';
      card.style.aspectRatio = `${crop.aspect.toFixed(4)}`;
      card.dataset.gridRows = '1';
      card.dataset.gridCols = '1';
      card.dataset.runCount = '1';
      card.dataset.cropBox = `${crop.cropX},0,${crop.cropW},${crop.cropH}`;
      card.dataset.runLessons = String(allLessons[targetIdx] ? allLessons[targetIdx].num : targetIdx + 1);

      mountPanoSvgStage(card, 'pano-run-svg', gradeNum, crop.cropX, 0, crop.cropW, crop.cropH);

      const overlay = document.createElement('div');
      overlay.className = 'pano-zones-overlay is-grid-mural is-single-tile';
      overlay.style.gridTemplateColumns = 'minmax(0, 1fr)';
      overlay.style.gridTemplateRows = 'minmax(0, 1fr)';

      const les = allLessons[targetIdx];
      if (les) {
        const col = buildLessonZoneCol({
          les,
          idx: targetIdx,
          rowPos: 0,
          colPos: 0,
          townTiles,
          activeLessonId,
          showChrome: false,
          isCompact: false,
          isSelected: true,
          interactiveSelect: false,
          getLessonSave,
          renderAnimalHtml,
          onSelectLesson,
          onZoomLesson,
          onClickAnimal
        });
        col.dataset.tileViewBox = `${crop.cropX} 0 ${crop.cropW} ${crop.cropH}`;
        overlay.appendChild(col);
      }
      card.appendChild(overlay);
      return card;
    }

    const { rows, cols, aspect } = getMuralGridDims(cleanIndices.length);
    const card = document.createElement('div');
    card.className = 'pano-run-card mode-care-multi mode-care-grid mode-tile-grid';
    card.style.aspectRatio = `${aspect.toFixed(4)}`;
    card.dataset.gridRows = String(rows);
    card.dataset.gridCols = String(cols);
    card.dataset.runCount = String(cleanIndices.length);
    card.dataset.cropBox = `0,0,${cols * SINGLE_CROP_W},${rows * PANO_H}`;
    card.dataset.runLessons = cleanIndices
      .map((i) => (allLessons[i] ? allLessons[i].num : i + 1))
      .join(',');

    const overlay = document.createElement('div');
    overlay.className = 'pano-zones-overlay is-grid-mural is-tile-grid';
    overlay.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;
    overlay.style.gridTemplateRows = `repeat(${rows}, minmax(0, 1fr))`;

    const slotCount = rows * cols;
    for (let pos = 0; pos < slotCount; pos += 1) {
      const rowPos = Math.floor(pos / cols);
      const colPos = pos % cols;
      if (pos >= cleanIndices.length) {
        const filler = document.createElement('div');
        filler.className = 'pano-zone-col is-unselected-cell is-empty-cell';
        overlay.appendChild(filler);
        continue;
      }
      const cellIdx = cleanIndices[pos];
      const les = allLessons[cellIdx];
      if (!les) {
        const filler = document.createElement('div');
        filler.className = 'pano-zone-col is-unselected-cell is-empty-cell';
        overlay.appendChild(filler);
        continue;
      }
      const crop = computeSingleLessonCrop(cellIdx, totalCount);
      const col = buildLessonZoneCol({
        les,
        idx: cellIdx,
        rowPos,
        colPos,
        townTiles,
        activeLessonId,
        showChrome: false,
        isCompact: true,
        isSelected: true,
        interactiveSelect: true,
        getLessonSave,
        renderAnimalHtml,
        onSelectLesson,
        onZoomLesson,
        onClickAnimal
      });
      col.classList.add('is-tile-cell');
      col.dataset.tileViewBox = `${crop.cropX} 0 ${crop.cropW} ${crop.cropH}`;
      mountPanoSvgOnly(col, 'pano-tile-svg', gradeNum, crop.cropX, 0, crop.cropW, crop.cropH, true);
      overlay.appendChild(col);
    }

    card.appendChild(overlay);
    if (window.LivingScene && typeof window.LivingScene.attachPanorama === 'function') {
      window.LivingScene.attachPanorama(card, {
        gradeNum,
        imageUrl: getTownImageUrl(gradeNum),
        cropX: 0,
        cropY: 0,
        cropW: SINGLE_CROP_W,
        cropH: PANO_H
      });
    }
    return card;
  }

  function createFullTownMapElement(opts) {
    if (window.LivingScene && typeof window.LivingScene.pruneDetached === 'function') {
      window.LivingScene.pruneDetached();
    }
    const {
      allLessons = [],
      gradeNum = 4,
      townTiles = [],
      activeLessonId = '',
      selectedSet = new Set(),
      previewFull = false,
      getLessonSave = () => ({ adopted: [], masteredChars: [] }),
      renderAnimalHtml = () => '',
      onSelectLesson = null
    } = opts;

    const total = allLessons.length;
    const { rows, cols, aspect } = getMuralGridDims(total);
    const board = document.createElement('div');
    board.className = 'town-mural-board';
    board.style.aspectRatio = `${aspect.toFixed(4)}`;
    board.dataset.gridRows = String(rows);
    board.dataset.gridCols = String(cols);

    const grid = document.createElement('div');
    grid.className = 'town-pano-zones is-grid-mural';
    grid.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;
    grid.style.gridTemplateRows = `repeat(${rows}, minmax(0, 1fr))`;

    allLessons.forEach((les, idx) => {
      const save = getLessonSave(les.id);
      const adopted = save.adopted || [];
      const mastered = save.masteredChars || [];
      const totalChars = (les.characters || []).length;
      const tileName = townTiles[idx] || les.worldName || `第${les.num}區`;
      const isLit = previewFull || adopted.length > 0 || mastered.length > 0;
      const isActive = les.id === activeLessonId;
      const isSelected = selectedSet && selectedSet.has(les.id);
      const rowPos = Math.floor(idx / cols);
      const colPos = idx % cols;
      const crop = computeSingleLessonCrop(idx, total);

      const zone = document.createElement('button');
      zone.type = 'button';
      zone.className = `town-pano-zone ${isLit ? 'is-lit' : 'is-unlit'} ${isActive ? 'is-active' : ''} ${isSelected ? 'is-selected' : ''} ${colPos > 0 ? 'has-hairline' : ''} ${rowPos > 0 ? 'has-top-hairline' : ''}`.trim();
      zone.dataset.lessonId = les.id;
      zone.dataset.lessonNum = String(les.num);
      zone.dataset.tileViewBox = `${crop.cropX} 0 ${crop.cropW} ${crop.cropH}`;
      zone.title = `第 ${les.num} 課〈${les.title}〉・${tileName}（已養 ${adopted.length} 隻）`;

      zone.innerHTML = `
        <div class="town-pano-top">
          <span class="town-pano-num">第${les.num}課</span>
          <span class="town-pano-status ${isLit ? 'lit' : ''}">${isLit ? `🐾 ${adopted.length}` : '待點亮'}</span>
        </div>
        <div class="town-pano-animals"></div>
        <div class="town-pano-foot">
          <span class="town-pano-title">${escapeAttr(les.title || tileName)}</span>
          <span>${mastered.length}/${totalChars}字</span>
        </div>
      `;
      mountPanoSvgOnly(zone, 'pano-tile-svg', gradeNum, crop.cropX, 0, crop.cropW, crop.cropH, true);

      const animalsWrap = zone.querySelector('.town-pano-animals');
      const mapIds = new Set();
      const mapGroups = [];
      (les.animals || []).forEach((animal) => {
        mapIds.add(animal.id);
        const residents = adopted.filter((e) => e.animalId === animal.id);
        if (residents.length > 0) {
          mapGroups.push({ animal, residents, slots: (les.zoneSlots && les.zoneSlots[animal.id]) || LEGACY_FALLBACK_SLOTS });
        }
      });
      adopted.forEach((entry) => {
        if (!mapIds.has(entry.animalId)) {
          mapIds.add(entry.animalId);
          const animal = resolveAnimalMeta(les, entry.animalId);
          const residents = adopted.filter((e) => e.animalId === entry.animalId);
          mapGroups.push({ animal, residents, slots: LEGACY_FALLBACK_SLOTS });
        }
      });
      mapGroups.forEach(({ animal, residents, slots }) => {
        residents.slice(0, 4).forEach((entry, rIdx) => {
          const baseSlot = slots[rIdx % slots.length];
          const posX = Math.min(86, Math.max(14, baseSlot.x));
          const posY = Math.min(82, Math.max(52, baseSlot.y));
          const mini = document.createElement('span');
          mini.className = 'jigsaw-mini-animal';
          mini.style.left = `${posX}%`;
          mini.style.top = `${posY}%`;
          mini.innerHTML = renderAnimalHtml(animal.id, entry.pose, Number(entry.talentLevel) || 0);
          animalsWrap.appendChild(mini);
        });
      });

      if (onSelectLesson) {
        zone.addEventListener('click', () => onSelectLesson(les));
      }

      grid.appendChild(zone);
    });

    board.appendChild(grid);
    return board;
  }

  return {
    PANO_W,
    PANO_H,
    getTownImageUrl,
    getMuralGridDims,
    getGridDims,
    clusterAdjacentLessons,
    clusterAdjacentPieces: clusterAdjacentLessons,
    formatRunSummary,
    formatClusterSummary: formatRunSummary,
    formatGridSummary,
    createPanoRunElement,
    createGridMuralElement,
    createFullTownMapElement
  };
})();
