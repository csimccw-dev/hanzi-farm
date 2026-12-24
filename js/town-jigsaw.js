window.TownJigsaw = (() => {
  const MURAL_W = 3840;
  const MURAL_H = 2160;
  const GRID_COLS = 4;
  const GRID_ROWS = 3;
  const CELL_W = MURAL_W / GRID_COLS; // 960 (4:3)
  const CELL_H = MURAL_H / GRID_ROWS; // 720
  const PANO_W = MURAL_W;
  const PANO_H = MURAL_H;
  const RUN_WIDTH_TABLE = {
    1: CELL_W,
    2: CELL_W * 2,
    3: CELL_W * 3,
    4: MURAL_W
  };

  function getLayoutSpec(totalLessons, gradeNum) {
    const n = Number(totalLessons) || 12;
    if (n === 10) {
      return {
        key: '10',
        total: 10,
        cols: 5,
        rows: 2,
        cssCols: 5,
        rowCounts: [5, 5],
        muralW: 3840,
        muralH: 1360,
        cellW: 768,
        cellH: 680,
        cropFullW: 3840,
        cropFullH: 1360
      };
    }
    if (n <= 9) {
      return {
        key: '9',
        total: 9,
        cols: 3,
        rows: 3,
        cssCols: 3,
        rowCounts: [3, 3, 3],
        muralW: 3840,
        muralH: 2160,
        cellW: 960,
        cellH: 720,
        cropFullW: 2880,
        cropFullH: 2160
      };
    }
    if (n === 11) {
      return {
        key: '11',
        total: 11,
        cols: 4,
        rows: 3,
        cssCols: 12, // rows 0-1 use span 3 (4 cells), row 2 uses span 4 (3 cells) -> ZERO dead tiles
        rowCounts: [4, 4, 3],
        muralW: 3840,
        muralH: 2160,
        cellW: 960,
        cellH: 720,
        cropFullW: 3840,
        cropFullH: 2160
      };
    }
    return {
      key: '12',
      total: 12,
      cols: 4,
      rows: 3,
      cssCols: 4,
      rowCounts: [4, 4, 4],
      muralW: 3840,
      muralH: 2160,
      cellW: 960,
      cellH: 720,
      cropFullW: 3840,
      cropFullH: 2160
    };
  }

  function getTownImageUrl(gradeNum, totalLessons) {
    const g = Math.min(6, Math.max(1, Number(gradeNum) || 4));
    const n = Number(totalLessons) || 12;
    if (g === 1 && n === 10) {
      return './images/town/iso-mural-g1-10.jpg?v=97';
    }
    return `./images/town/iso-mural-g${g}.jpg?v=97`;
  }

  function computeCellRect(idx, totalLessons) {
    const spec = getLayoutSpec(totalLessons);
    const i = Math.max(0, Math.min(spec.total - 1, Number(idx) || 0));

    if (spec.key === '11') {
      if (i < 8) {
        const row = Math.floor(i / 4);
        const col = i % 4;
        return {
          row,
          col,
          muralTileIdx: row * 4 + col,
          colStart: col * 3 + 1,
          colSpan: 3,
          cropX: col * 960,
          cropY: row * 720,
          cropW: 960,
          cropH: 720,
          aspect: 960 / 720
        };
      }
      const col = i - 8; // 0, 1, 2
      return {
        row: 2,
        col,
        muralTileIdx: 8 + col,
        colStart: col * 4 + 1,
        colSpan: 4,
        cropX: col * 1280,
        cropY: 1440,
        cropW: 1280,
        cropH: 720,
        aspect: 1280 / 720
      };
    }

    const row = Math.floor(i / spec.cols);
    const col = i % spec.cols;
    const muralTileIdx = spec.key === '9' ? (row * 4 + col) : i;
    return {
      row,
      col,
      muralTileIdx,
      colStart: col + 1,
      colSpan: 1,
      cropX: col * spec.cellW,
      cropY: row * spec.cellH,
      cropW: spec.cellW,
      cropH: spec.cellH,
      aspect: spec.cellW / spec.cellH
    };
  }

  function computeSpanBounds(indices, totalLessons) {
    const spec = getLayoutSpec(totalLessons);
    const clean = Array.isArray(indices) && indices.length > 0 ? indices : [0];
    let minRow = spec.rows - 1;
    let maxRow = 0;
    let minX = spec.cropFullW;
    let maxX = 0;
    let minCol = spec.cols - 1;
    let maxCol = 0;

    clean.forEach((idx) => {
      const cell = computeCellRect(idx, spec.total);
      if (cell.row < minRow) minRow = cell.row;
      if (cell.row > maxRow) maxRow = cell.row;
      if (cell.col < minCol) minCol = cell.col;
      if (cell.col > maxCol) maxCol = cell.col;
      if (cell.cropX < minX) minX = cell.cropX;
      if (cell.cropX + cell.cropW > maxX) maxX = cell.cropX + cell.cropW;
    });

    const spanRows = maxRow - minRow + 1;
    const isFullGrid = clean.length >= spec.total && minRow === 0 && maxRow === spec.rows - 1;
    if (isFullGrid) {
      return {
        spec,
        minRow: 0,
        maxRow: spec.rows - 1,
        minCol: 0,
        maxCol: spec.cols - 1,
        spanRows: spec.rows,
        spanCols: spec.cols,
        cropX: 0,
        cropY: 0,
        cropW: spec.cropFullW,
        cropH: spec.cropFullH,
        aspect: spec.cropFullW / spec.cropFullH,
        isFullGrid: true
      };
    }

    // For partial multi-selection across rows in 11-lesson layout, snap horizontal span to full width if mixing rows 0-1 & row 2
    if (spec.key === '11' && maxRow === 2 && minRow < 2) {
      minX = 0;
      maxX = 3840;
    }

    const spanCols = Math.max(1, maxCol - minCol + 1);
    const cropX = Math.max(0, minX);
    const cropY = minRow * spec.cellH;
    const cropW = Math.max(spec.cellW, maxX - cropX);
    const cropH = spanRows * spec.cellH;
    return {
      spec,
      minRow,
      maxRow,
      minCol,
      maxCol,
      spanRows,
      spanCols,
      cropX,
      cropY,
      cropW,
      cropH,
      aspect: cropW / cropH,
      isFullGrid: false
    };
  }

  function getMuralGridDims(countOrIndices, totalLessons) {
    if (Array.isArray(countOrIndices) && countOrIndices.length > 0) {
      const b = computeSpanBounds(countOrIndices, totalLessons);
      return { rows: b.spanRows, cols: b.spanCols, aspect: b.aspect };
    }
    const spec = getLayoutSpec(countOrIndices);
    return { rows: spec.rows, cols: spec.cols, aspect: spec.cropFullW / spec.cropFullH };
  }

  function getGridDims(totalLessons) {
    return getMuralGridDims(Math.max(1, Number(totalLessons) || 12));
  }

  function computeGridAnimalScale(spanRows, spanCols) {
    const count = spanRows * spanCols;
    if (count <= 1) return 1.0;
    if (count <= 2) return 0.72;
    if (count <= 4) return 0.62;
    if (count <= 10) return 0.48;
    return 0.42;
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
    const totalCount = Array.isArray(allLessons) && allLessons.length > 0 ? allLessons.length : 12;
    const { rows, cols } = getMuralGridDims(clean, totalCount);
    const span = formatLessonSpan(clean, allLessons);
    const layoutTag = (totalCount === 11 && clean.length === 11) ? '11 課滿版（4＋4＋3）' : `${rows}×${cols}`;
    return `🖼️ 已將所選 ${clean.length} 課（${span}）無縫連接成 ${layoutTag} 繪本大圖！（點任意區域切換課次）`;
  }

  function mountPanoSvgOnly(containerEl, svgClass, gradeNum, totalLessons, cropX, cropY, cropW, cropH, prepend = false) {
    const spec = getLayoutSpec(totalLessons);
    const panoUrl = getTownImageUrl(gradeNum, totalLessons);
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('class', svgClass);
    svg.setAttribute('viewBox', `${cropX} ${cropY} ${cropW} ${cropH}`);
    const isSingleTileCrop = cropW < spec.muralW && cropH < spec.muralH;
    svg.setAttribute('preserveAspectRatio', isSingleTileCrop ? 'xMidYMin slice' : 'xMidYMid slice');
    svg.setAttribute('xmlns', svgNS);

    const img = document.createElementNS(svgNS, 'image');
    img.setAttribute('class', 'pano-static-img');
    img.setAttribute('href', panoUrl);
    img.setAttribute('x', '0');
    img.setAttribute('y', '0');
    img.setAttribute('width', String(spec.muralW));
    img.setAttribute('height', String(spec.muralH));
    img.setAttribute('preserveAspectRatio', 'none');
    svg.appendChild(img);

    if (prepend && containerEl.firstChild) {
      containerEl.insertBefore(svg, containerEl.firstChild);
    } else {
      containerEl.appendChild(svg);
    }
    return { svg, panoUrl };
  }

  function mountPanoSvgStage(containerEl, svgClass, gradeNum, totalLessons, cropX, cropY, cropW, cropH) {
    const { panoUrl } = mountPanoSvgOnly(containerEl, svgClass, gradeNum, totalLessons, cropX, cropY, cropW, cropH, false);

    if (window.LivingScene && typeof window.LivingScene.attachPanorama === 'function') {
      window.LivingScene.attachPanorama(containerEl, {
        gradeNum,
        totalLessons,
        imageUrl: panoUrl,
        isIsometricMural: true,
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

  function appendAdoptedAnimals(animalsLayer, les, adopted, tileName, isCompact, renderAnimalHtml, onClickAnimal, gradeNum, tileIdx, totalLessons) {
    const handledIds = new Set();
    const groups = [];
    const sh = window.SceneHabitats;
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

    animalsLayer.dataset.gradeNum = String(gradeNum || 4);
    animalsLayer.dataset.tileIdx = String(tileIdx !== undefined ? tileIdx : 0);
    animalsLayer.dataset.totalLessons = String(totalLessons || 12);

    groups.forEach(({ animal, residents, slots }) => {
      residents.forEach((entry, rIdx) => {
        const spawn = sh && typeof sh.getSpawnPoint === 'function'
          ? sh.getSpawnPoint(gradeNum, tileIdx, animal.id, rIdx, totalLessons)
          : null;
        let posX = 50;
        let posY = 74;
        if (spawn) {
          posX = spawn.x;
          posY = spawn.y;
        } else {
          const baseSlot = slots[rIdx % slots.length];
          const cycle = Math.floor(rIdx / slots.length);
          posX = Math.min(90, Math.max(10, baseSlot.x + (cycle % 2 === 0 ? cycle * 3 : -cycle * 3)));
          posY = Math.min(86, Math.max(54, baseSlot.y + cycle * 2.5));
        }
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
        sprite.dataset.gradeNum = String(gradeNum || 4);
        sprite.dataset.tileIdx = String(tileIdx !== undefined ? tileIdx : 0);
        sprite.dataset.totalLessons = String(totalLessons || 12);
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
      window.AnimalRoam.attachLayer(animalsLayer, { isCompact, gradeNum, tileIdx, totalLessons });
    }
  }

  function buildLessonZoneCol(opts) {
    const {
      les, idx, gradeNum = 4, totalLessons = 12, rowPos, colPos, townTiles, activeLessonId, showChrome, isCompact,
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
      appendAdoptedAnimals(animalsLayer, les, adopted, tileName, isCompact, renderAnimalHtml, onClickAnimal, gradeNum, idx, totalLessons);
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

    const totalLessons = allLessons.length || 12;
    const { indices, cropX, cropW, cropH, aspect } = run;
    const card = document.createElement('div');
    card.className = `pano-run-card mode-${mode}`;
    card.style.aspectRatio = `${aspect.toFixed(4)}`;
    card.dataset.runCount = String(indices.length);
    card.dataset.runLessons = indices
      .map((i) => (allLessons[i] ? allLessons[i].num : i + 1))
      .join(',');

    mountPanoSvgStage(card, 'pano-run-svg', gradeNum, totalLessons, cropX, 0, cropW, cropH);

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
        gradeNum,
        totalLessons,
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

    const totalLessons = allLessons.length || 12;
    const spec = getLayoutSpec(totalLessons);
    const cleanIndices = Array.from(new Set(
      indices.map((v) => Number(v)).filter((v) => Number.isInteger(v) && v >= 0 && v < allLessons.length)
    )).sort((a, b) => a - b);
    if (cleanIndices.length === 0 && allLessons.length > 0) {
      cleanIndices.push(0);
    }

    const singleMode = Boolean(isSingleFocus) || cleanIndices.length <= 1;

    if (singleMode) {
      const targetIdx = cleanIndices[0] || 0;
      const cell = computeCellRect(targetIdx, totalLessons);
      const card = document.createElement('div');
      card.className = 'pano-run-card mode-care-single mode-care-grid mode-iso-mural';
      card.style.aspectRatio = `${cell.aspect.toFixed(4)}`;
      card.dataset.gridRows = '1';
      card.dataset.gridCols = '1';
      card.dataset.runCount = '1';
      card.dataset.cropBox = `${cell.cropX},${cell.cropY},${cell.cropW},${cell.cropH}`;
      card.dataset.runLessons = String(allLessons[targetIdx] ? allLessons[targetIdx].num : targetIdx + 1);

      mountPanoSvgStage(card, 'pano-run-svg', gradeNum, totalLessons, cell.cropX, cell.cropY, cell.cropW, cell.cropH);

      const overlay = document.createElement('div');
      overlay.className = 'pano-zones-overlay is-grid-mural is-iso-mural is-single-tile';
      overlay.style.gridTemplateColumns = 'minmax(0, 1fr)';
      overlay.style.gridTemplateRows = 'minmax(0, 1fr)';
      overlay.style.setProperty('--grid-animal-scale', '1');

      const les = allLessons[targetIdx];
      if (les) {
        const col = buildLessonZoneCol({
          les,
          idx: targetIdx,
          gradeNum,
          totalLessons,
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
        col.dataset.tileViewBox = `${cell.cropX} ${cell.cropY} ${cell.cropW} ${cell.cropH}`;
        overlay.appendChild(col);
      }
      card.appendChild(overlay);
      return card;
    }

    const selectedSet = new Set(cleanIndices);
    const bounds = computeSpanBounds(cleanIndices, totalLessons);
    const { minRow, maxRow, minCol, maxCol, spanRows, spanCols, cropX: viewX, cropY: viewY, cropW: viewW, cropH: viewH, aspect, isFullGrid } = bounds;

    const card = document.createElement('div');
    card.className = 'pano-run-card mode-care-multi mode-care-grid mode-iso-mural';
    card.style.aspectRatio = `${aspect.toFixed(4)}`;
    card.dataset.gridRows = String(spanRows);
    card.dataset.gridCols = String(spanCols);
    card.dataset.totalLessons = String(totalLessons);
    card.dataset.runCount = String(cleanIndices.length);
    card.dataset.cropBox = `${viewX},${viewY},${viewW},${viewH}`;
    card.dataset.runLessons = cleanIndices
      .map((i) => (allLessons[i] ? allLessons[i].num : i + 1))
      .join(',');

    mountPanoSvgStage(card, 'pano-run-svg', gradeNum, totalLessons, viewX, viewY, viewW, viewH);

    const overlay = document.createElement('div');
    overlay.className = 'pano-zones-overlay is-grid-mural is-iso-mural';
    overlay.style.setProperty('--grid-animal-scale', String(computeGridAnimalScale(spanRows, spanCols)));
    const isCompact = spanCols >= 2 || spanRows >= 2;

    if (spec.key === '11' && isFullGrid) {
      // Exact 11-lesson full board: row 0 (4 cols, span 3), row 1 (4 cols, span 3), row 2 (3 cols, span 4) -> ZERO dead cells!
      overlay.style.gridTemplateColumns = 'repeat(12, minmax(0, 1fr))';
      overlay.style.gridTemplateRows = 'repeat(3, minmax(0, 1fr))';
      allLessons.slice(0, 11).forEach((les, idx) => {
        const cellRect = computeCellRect(idx, 11);
        const col = buildLessonZoneCol({
          les,
          idx,
          gradeNum,
          totalLessons: 11,
          rowPos: cellRect.row,
          colPos: cellRect.col,
          townTiles,
          activeLessonId,
          showChrome: false,
          isCompact: true,
          isSelected: selectedSet.has(idx),
          interactiveSelect: selectedSet.has(idx),
          getLessonSave,
          renderAnimalHtml,
          onSelectLesson,
          onZoomLesson,
          onClickAnimal
        });
        col.style.gridColumn = `${cellRect.colStart} / span ${cellRect.colSpan}`;
        col.style.gridRow = `${cellRect.row + 1}`;
        col.dataset.tileViewBox = `${cellRect.cropX} ${cellRect.cropY} ${cellRect.cropW} ${cellRect.cropH}`;
        overlay.appendChild(col);
      });
    } else if (spec.key === '11') {
      // Partial selection within 11-lesson book: build CSS 12-track grid over spanRows cleanly without empty slots
      overlay.style.gridTemplateColumns = 'repeat(12, minmax(0, 1fr))';
      overlay.style.gridTemplateRows = `repeat(${spanRows}, minmax(0, 1fr))`;
      for (let r = minRow; r <= maxRow; r += 1) {
        const rowLen = spec.rowCounts[r];
        const rowStartIdx = r === 0 ? 0 : (r === 1 ? 4 : 8);
        const cStart = (viewX === 0) ? 0 : minCol;
        const cEnd = (viewX === 0 && viewW >= 3840) ? rowLen - 1 : Math.min(rowLen - 1, maxCol);
        for (let c = cStart; c <= cEnd; c += 1) {
          const cellIdx = rowStartIdx + c;
          const les = allLessons[cellIdx];
          if (!les) continue;
          const cellRect = computeCellRect(cellIdx, 11);
          const isSelected = selectedSet.has(cellIdx);
          const col = buildLessonZoneCol({
            les,
            idx: cellIdx,
            gradeNum,
            totalLessons: 11,
            rowPos: r - minRow,
            colPos: c - cStart,
            townTiles,
            activeLessonId,
            showChrome: false,
            isCompact,
            isSelected,
            interactiveSelect: isSelected,
            getLessonSave,
            renderAnimalHtml,
            onSelectLesson,
            onZoomLesson,
            onClickAnimal
          });
          col.style.gridColumn = (viewW >= 3840)
            ? `${cellRect.colStart} / span ${cellRect.colSpan}`
            : `${Math.round(((cellRect.cropX - viewX) / viewW) * 12) + 1} / span ${Math.max(1, Math.round((cellRect.cropW / viewW) * 12))}`;
          col.style.gridRow = `${(r - minRow) + 1}`;
          col.dataset.tileViewBox = `${cellRect.cropX} ${cellRect.cropY} ${cellRect.cropW} ${cellRect.cropH}`;
          overlay.appendChild(col);
        }
      }
    } else {
      overlay.style.gridTemplateColumns = `repeat(${spanCols}, minmax(0, 1fr))`;
      overlay.style.gridTemplateRows = `repeat(${spanRows}, minmax(0, 1fr))`;
      for (let r = minRow; r <= maxRow; r += 1) {
        for (let c = minCol; c <= maxCol; c += 1) {
          const cellIdx = r * spec.cols + c;
          const les = allLessons[cellIdx];
          if (!les) continue;
          const cellRect = computeCellRect(cellIdx, totalLessons);
          const isSelected = selectedSet.has(cellIdx);
          const col = buildLessonZoneCol({
            les,
            idx: cellIdx,
            gradeNum,
            totalLessons,
            rowPos: r - minRow,
            colPos: c - minCol,
            townTiles,
            activeLessonId,
            showChrome: false,
            isCompact,
            isSelected,
            interactiveSelect: isSelected,
            getLessonSave,
            renderAnimalHtml,
            onSelectLesson,
            onZoomLesson,
            onClickAnimal
          });
          col.dataset.tileViewBox = `${cellRect.cropX} ${cellRect.cropY} ${cellRect.cropW} ${cellRect.cropH}`;
          overlay.appendChild(col);
        }
      }
    }

    card.appendChild(overlay);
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

    const totalLessons = allLessons.length || 12;
    const spec = getLayoutSpec(totalLessons);
    const board = document.createElement('div');
    board.className = 'town-mural-board mode-iso-mural';
    board.style.aspectRatio = `${(spec.cropFullW / spec.cropFullH).toFixed(4)}`;
    board.dataset.gridRows = String(spec.rows);
    board.dataset.gridCols = String(spec.cols);
    board.dataset.totalLessons = String(totalLessons);

    mountPanoSvgOnly(board, 'town-mural-svg', gradeNum, totalLessons, 0, 0, spec.cropFullW, spec.cropFullH, false);

    const grid = document.createElement('div');
    grid.className = 'town-pano-zones is-grid-mural is-iso-mural';
    grid.style.gridTemplateColumns = `repeat(${spec.cssCols}, minmax(0, 1fr))`;
    grid.style.gridTemplateRows = `repeat(${spec.rows}, minmax(0, 1fr))`;
    grid.style.setProperty('--grid-animal-scale', String(computeGridAnimalScale(spec.rows, spec.cols)));

    allLessons.slice(0, spec.total).forEach((les, idx) => {
      const save = getLessonSave(les.id);
      const adopted = save.adopted || [];
      const mastered = save.masteredChars || [];
      const totalChars = (les.characters || []).length;
      const tileName = townTiles[idx] || les.worldName || `第${les.num}區`;
      const isLit = previewFull || adopted.length > 0 || mastered.length > 0;
      const isActive = les.id === activeLessonId;
      const isSelected = selectedSet && selectedSet.has(les.id);
      const cellRect = computeCellRect(idx, totalLessons);

      const zone = document.createElement('button');
      zone.type = 'button';
      zone.className = `town-pano-zone ${isLit ? 'is-lit' : 'is-unlit'} ${isActive ? 'is-active' : ''} ${isSelected ? 'is-selected' : ''} ${cellRect.col > 0 ? 'has-hairline' : ''} ${cellRect.row > 0 ? 'has-top-hairline' : ''}`.trim();
      if (spec.key === '11') {
        zone.style.gridColumn = `${cellRect.colStart} / span ${cellRect.colSpan}`;
        zone.style.gridRow = `${cellRect.row + 1}`;
      }
      zone.dataset.lessonId = les.id;
      zone.dataset.lessonNum = String(les.num);
      zone.dataset.tileViewBox = `${cellRect.cropX} ${cellRect.cropY} ${cellRect.cropW} ${cellRect.cropH}`;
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
        const sh = window.SceneHabitats;
        residents.slice(0, 4).forEach((entry, rIdx) => {
          const spawn = sh && typeof sh.getSpawnPoint === 'function'
            ? sh.getSpawnPoint(gradeNum, idx, animal.id, rIdx, totalLessons)
            : null;
          let posX = 50;
          let posY = 74;
          if (spawn) {
            posX = Math.min(90, Math.max(10, spawn.x));
            posY = Math.min(92, Math.max(22, spawn.y));
          } else {
            const baseSlot = slots[rIdx % slots.length];
            posX = Math.min(86, Math.max(14, baseSlot.x));
            posY = Math.min(82, Math.max(52, baseSlot.y));
          }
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
    getLayoutSpec,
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
