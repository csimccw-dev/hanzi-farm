window.TownJigsaw = (() => {
  const BOARD_W = 1376;
  const BOARD_H = 768;
  const TAB_RATIO = 0.215;
  const TAB_PAD_RATIO = 0.24;
  const CLUSTER_PAD = 10;

  let uidCounter = 0;

  function getTownImageUrl(gradeNum) {
    const g = Math.min(6, Math.max(1, Number(gradeNum) || 4));
    return `./images/town/town-g${g}.png?v=76`;
  }

  function getGridDims(totalLessons) {
    if (Number(totalLessons) <= 9) {
      return { cols: 3, rows: 3 };
    }
    return { cols: 4, rows: 3 };
  }

  function getLessonCell(idx, totalLessons) {
    const { cols, rows } = getGridDims(totalLessons);
    const cw = BOARD_W / cols;
    const ch = BOARD_H / rows;
    return {
      idx,
      row: Math.floor(idx / cols),
      col: idx % cols,
      cols,
      rows,
      cw,
      ch
    };
  }

  function getEdgeSigns(r, c, cols, rows) {
    return {
      top: r === 0 ? 0 : -(((r - 1 + c) % 2 === 0) ? -1 : 1),
      bottom: r === rows - 1 ? 0 : (((r + c) % 2 === 0) ? -1 : 1),
      left: c === 0 ? 0 : -(((r + c - 1) % 2 === 0) ? 1 : -1),
      right: c === cols - 1 ? 0 : (((r + c) % 2 === 0) ? 1 : -1)
    };
  }

  function appendJigsawEdge(cmds, x0, y0, x1, y1, dirSign, tabDepth) {
    if (!dirSign) {
      cmds.push(`L ${x1.toFixed(2)} ${y1.toFixed(2)}`);
      return;
    }
    const dx = x1 - x0;
    const dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    // Outward normal for clockwise traversal
    const nx = dy / len;
    const ny = -dx / len;
    const h = tabDepth * dirSign;

    const pt = (u, v) => {
      const px = x0 + u * dx + v * h * nx;
      const py = y0 + u * dy + v * h * ny;
      return `${px.toFixed(2)} ${py.toFixed(2)}`;
    };

    cmds.push(`C ${pt(0.22, 0)} ${pt(0.32, -0.04)} ${pt(0.37, -0.06)}`);
    cmds.push(`C ${pt(0.41, -0.08)} ${pt(0.35, 0.38)} ${pt(0.36, 0.64)}`);
    cmds.push(`C ${pt(0.37, 0.90)} ${pt(0.43, 1.00)} ${pt(0.50, 1.00)}`);
    cmds.push(`C ${pt(0.57, 1.00)} ${pt(0.63, 0.90)} ${pt(0.64, 0.64)}`);
    cmds.push(`C ${pt(0.65, 0.38)} ${pt(0.59, -0.08)} ${pt(0.63, -0.06)}`);
    cmds.push(`C ${pt(0.68, -0.04)} ${pt(0.78, 0)} ${pt(1.00, 0)}`);
  }

  function buildPiecePath(r, c, cols, rows) {
    const cw = BOARD_W / cols;
    const ch = BOARD_H / rows;
    const x0 = c * cw;
    const y0 = r * ch;
    const x1 = x0 + cw;
    const y1 = y0 + ch;
    const tabDepth = Math.min(cw, ch) * TAB_RATIO;
    const edges = getEdgeSigns(r, c, cols, rows);

    const cmds = [`M ${x0.toFixed(2)} ${y0.toFixed(2)}`];
    appendJigsawEdge(cmds, x0, y0, x1, y0, edges.top, tabDepth);
    appendJigsawEdge(cmds, x1, y0, x1, y1, edges.right, tabDepth);
    appendJigsawEdge(cmds, x1, y1, x0, y1, edges.bottom, tabDepth);
    appendJigsawEdge(cmds, x0, y1, x0, y0, edges.left, tabDepth);
    cmds.push('Z');
    return cmds.join(' ');
  }

  function getPieceBounds(r, c, cols, rows) {
    const cw = BOARD_W / cols;
    const ch = BOARD_H / rows;
    const x0 = c * cw;
    const y0 = r * ch;
    const x1 = x0 + cw;
    const y1 = y0 + ch;
    const tabPad = Math.min(cw, ch) * TAB_PAD_RATIO;
    const edges = getEdgeSigns(r, c, cols, rows);

    return {
      minX: x0 - (edges.left > 0 ? tabPad : 0),
      minY: y0 - (edges.top > 0 ? tabPad : 0),
      maxX: x1 + (edges.right > 0 ? tabPad : 0),
      maxY: y1 + (edges.bottom > 0 ? tabPad : 0)
    };
  }

  function computeClusterBounds(indices, cols, rows, pad = CLUSTER_PAD) {
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    let minC = Infinity;
    let maxC = -1;
    let minR = Infinity;
    let maxR = -1;

    indices.forEach((idx) => {
      const r = Math.floor(idx / cols);
      const c = idx % cols;
      const b = getPieceBounds(r, c, cols, rows);
      minX = Math.min(minX, b.minX);
      minY = Math.min(minY, b.minY);
      maxX = Math.max(maxX, b.maxX);
      maxY = Math.max(maxY, b.maxY);
      minC = Math.min(minC, c);
      maxC = Math.max(maxC, c);
      minR = Math.min(minR, r);
      maxR = Math.max(maxR, r);
    });

    minX -= pad;
    minY -= pad;
    maxX += pad;
    maxY += pad;

    return {
      indices: [...indices].sort((a, b) => a - b),
      cols,
      rows,
      minX,
      minY,
      maxX,
      maxY,
      width: maxX - minX,
      height: maxY - minY,
      colSpan: Math.max(1, maxC - minC + 1),
      rowSpan: Math.max(1, maxR - minR + 1)
    };
  }

  function clusterAdjacentPieces(selectedIndices, totalLessons) {
    const { cols, rows } = getGridDims(totalLessons);
    const maxSlots = cols * rows;
    const clean = Array.from(new Set(
      (selectedIndices || []).map((n) => Number(n)).filter((n) => Number.isInteger(n) && n >= 0 && n < maxSlots)
    )).sort((a, b) => a - b);

    const selectedSet = new Set(clean);
    const visited = new Set();
    const clusters = [];

    clean.forEach((startIdx) => {
      if (visited.has(startIdx)) return;
      const queue = [startIdx];
      const group = [];
      visited.add(startIdx);

      while (queue.length > 0) {
        const cur = queue.shift();
        group.push(cur);
        const r = Math.floor(cur / cols);
        const c = cur % cols;
        const neighbors = [
          r > 0 ? (r - 1) * cols + c : -1,
          r < rows - 1 ? (r + 1) * cols + c : -1,
          c > 0 ? r * cols + (c - 1) : -1,
          c < cols - 1 ? r * cols + (c + 1) : -1
        ];
        neighbors.forEach((nIdx) => {
          if (nIdx >= 0 && selectedSet.has(nIdx) && !visited.has(nIdx)) {
            visited.add(nIdx);
            queue.push(nIdx);
          }
        });
      }

      clusters.push(computeClusterBounds(group, cols, rows, CLUSTER_PAD));
    });

    clusters.sort((a, b) => a.indices[0] - b.indices[0]);
    return clusters;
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

  function formatClusterSummary(clusters, allLessons) {
    if (!Array.isArray(clusters) || clusters.length === 0) return '';
    if (clusters.length === 1) {
      const n = clusters[0].indices.length;
      if (n <= 1) return '';
      return `🧩 相鄰的 ${n} 課（${formatLessonSpan(clusters[0].indices, allLessons)}）已無縫拼合為一幅連續風景！`;
    }
    const parts = clusters.map((cl) => {
      const span = formatLessonSpan(cl.indices, allLessons);
      return cl.indices.length > 1 ? `相鄰拼合（${span}）` : `獨立拼圖（${span}）`;
    });
    return `🧩 依課次相鄰位置拼組：${parts.join(' ＋ ')}（不連續的課分開顯示）`;
  }

  function createClusterElement(opts) {
    const {
      cluster,
      allLessons = [],
      gradeNum = 4,
      townTiles = [],
      totalLessons = allLessons.length,
      activeLessonId = '',
      selectedSet = new Set(),
      mode = 'care-multi',
      previewFull = false,
      getLessonSave = () => ({ adopted: [], masteredChars: [] }),
      renderAnimalHtml = () => '',
      onSelectLesson = null,
      onZoomLesson = null,
      onClickAnimal = null
    } = opts;

    uidCounter += 1;
    const prefix = `tj_${uidCounter}`;
    const { cols, rows, minX, minY, width, height } = cluster;
    const cw = BOARD_W / cols;
    const ch = BOARD_H / rows;
    const townImgUrl = getTownImageUrl(gradeNum);

    const wrap = document.createElement('div');
    wrap.className = `jigsaw-cluster-wrap mode-${mode}`;
    wrap.style.aspectRatio = `${width} / ${height}`;
    wrap.dataset.clusterSize = String(cluster.indices.length);

    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('class', 'jigsaw-cluster-svg');
    svg.setAttribute('viewBox', `${minX.toFixed(2)} ${minY.toFixed(2)} ${width.toFixed(2)} ${height.toFixed(2)}`);
    svg.setAttribute('xmlns', svgNS);

    const defs = document.createElementNS(svgNS, 'defs');
    const filter = document.createElementNS(svgNS, 'filter');
    filter.setAttribute('id', `${prefix}_shadow`);
    filter.setAttribute('x', '-8%');
    filter.setAttribute('y', '-8%');
    filter.setAttribute('width', '116%');
    filter.setAttribute('height', '116%');
    const ds = document.createElementNS(svgNS, 'feDropShadow');
    ds.setAttribute('dx', '0');
    ds.setAttribute('dy', '3');
    ds.setAttribute('stdDeviation', '3.5');
    ds.setAttribute('flood-color', '#0f172a');
    ds.setAttribute('flood-opacity', '0.26');
    filter.appendChild(ds);
    defs.appendChild(filter);

    const pieceInfos = cluster.indices.map((idx) => {
      const r = Math.floor(idx / cols);
      const c = idx % cols;
      const d = buildPiecePath(r, c, cols, rows);
      const les = allLessons[idx] || null;
      const save = les ? getLessonSave(les.id) : { adopted: [], masteredChars: [] };
      const adopted = save.adopted || [];
      const mastered = save.masteredChars || [];
      const isBonusSlot = !les;
      const allLitBonus = isBonusSlot && allLessons.every((l) => {
        const s = getLessonSave(l.id);
        return (s.adopted || []).length > 0 || (s.masteredChars || []).length > 0;
      });
      const isLit = isBonusSlot
        ? (previewFull || allLitBonus)
        : (previewFull || mode !== 'town-full' || adopted.length > 0 || mastered.length > 0);
      const isActive = Boolean(les && les.id === activeLessonId);
      const isSelected = Boolean(les && selectedSet && selectedSet.has(les.id));

      const clipPath = document.createElementNS(svgNS, 'clipPath');
      clipPath.setAttribute('id', `${prefix}_clip_${idx}`);
      const clipShape = document.createElementNS(svgNS, 'path');
      clipShape.setAttribute('d', d);
      clipPath.appendChild(clipShape);
      defs.appendChild(clipPath);

      return { idx, r, c, d, les, save, adopted, mastered, isBonusSlot, isLit, isActive, isSelected };
    });

    svg.appendChild(defs);

    const piecesLayer = document.createElementNS(svgNS, 'g');
    piecesLayer.setAttribute('filter', `url(#${prefix}_shadow)`);

    pieceInfos.forEach((info) => {
      const { idx, d, les, isBonusSlot, isLit, isActive, isSelected } = info;
      const g = document.createElementNS(svgNS, 'g');
      g.setAttribute('class', `jigsaw-piece-group ${isLit ? 'is-lit' : 'is-unlit'} ${isActive ? 'is-active' : ''} ${isSelected ? 'is-selected' : ''} ${isBonusSlot ? 'is-bonus' : ''}`.trim());
      g.setAttribute('data-piece-idx', String(idx));
      if (les) {
        g.setAttribute('data-lesson-id', les.id);
        g.setAttribute('data-lesson-num', String(les.num));
      }

      const img = document.createElementNS(svgNS, 'image');
      img.setAttribute('href', townImgUrl);
      img.setAttribute('x', '0');
      img.setAttribute('y', '0');
      img.setAttribute('width', String(BOARD_W));
      img.setAttribute('height', String(BOARD_H));
      img.setAttribute('preserveAspectRatio', 'none');
      img.setAttribute('clip-path', `url(#${prefix}_clip_${idx})`);
      g.appendChild(img);

      if (mode === 'town-full' && !isLit) {
        const veil = document.createElementNS(svgNS, 'path');
        veil.setAttribute('d', d);
        veil.setAttribute('class', 'jigsaw-unlit-veil');
        g.appendChild(veil);
      }

      const seam = document.createElementNS(svgNS, 'path');
      seam.setAttribute('d', d);
      seam.setAttribute('class', 'jigsaw-piece-seam');
      g.appendChild(seam);

      piecesLayer.appendChild(g);
    });

    svg.appendChild(piecesLayer);

    // Highlight rings rendered above all interlocking seams
    const ringsLayer = document.createElementNS(svgNS, 'g');
    ringsLayer.setAttribute('class', 'jigsaw-rings-layer');
    pieceInfos.forEach((info) => {
      if (info.isSelected && mode === 'town-full' && !info.isActive) {
        const selRing = document.createElementNS(svgNS, 'path');
        selRing.setAttribute('d', info.d);
        selRing.setAttribute('class', 'jigsaw-piece-selected-ring');
        ringsLayer.appendChild(selRing);
      }
      if (info.isActive && (mode === 'care-multi' || mode === 'town-full')) {
        const actRing = document.createElementNS(svgNS, 'path');
        actRing.setAttribute('d', info.d);
        actRing.setAttribute('class', 'jigsaw-piece-active-ring');
        ringsLayer.appendChild(actRing);
      }
    });
    svg.appendChild(ringsLayer);

    wrap.appendChild(svg);

    // Exact aligned HTML overlay for crisp zhuyin-free badges & interactive animals
    const overlay = document.createElement('div');
    overlay.className = 'jigsaw-cluster-overlay';

    pieceInfos.forEach((info) => {
      const { idx, r, c, les, adopted, mastered, isBonusSlot, isLit, isActive } = info;
      const cellBox = document.createElement('div');
      cellBox.className = `jigsaw-cell-box ${isActive ? 'is-active' : ''} ${isBonusSlot ? 'is-bonus' : ''}`.trim();
      cellBox.style.left = `${((c * cw - minX) / width) * 100}%`;
      cellBox.style.top = `${((r * ch - minY) / height) * 100}%`;
      cellBox.style.width = `${(cw / width) * 100}%`;
      cellBox.style.height = `${(ch / height) * 100}%`;
      cellBox.dataset.pieceIdx = String(idx);
      if (les) {
        cellBox.dataset.lessonId = les.id;
        cellBox.dataset.lessonNum = String(les.num);
      }

      if (isBonusSlot) {
        cellBox.innerHTML = `
          <div class="jigsaw-cell-head">
            <span class="jigsaw-cell-badge bonus">${isLit ? '✨ 完拼風景' : '✨ 完拼彩蛋'}</span>
          </div>
        `;
        overlay.appendChild(cellBox);
        return;
      }

      const tileName = townTiles[idx] || les.worldName || `第${les.num}區`;
      const totalChars = (les.characters || []).length;

      const head = document.createElement('div');
      head.className = 'jigsaw-cell-head';
      if (mode === 'care-single') {
        head.innerHTML = `<span class="jigsaw-cell-badge">🧩 第 ${les.num} 課・${escapeAttr(tileName)}</span>`;
      } else if (mode === 'care-multi') {
        head.innerHTML = `
          <span class="jigsaw-cell-badge">第 ${les.num} 課</span>
          <button type="button" class="jigsaw-cell-zoom" title="單獨放大第 ${les.num} 課">🔍</button>
        `;
        const zBtn = head.querySelector('.jigsaw-cell-zoom');
        if (zBtn && onZoomLesson) {
          zBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            onZoomLesson(les);
          });
        }
      } else {
        const statusTxt = isLit ? `🐾 ${adopted.length}` : '待點亮';
        head.innerHTML = `
          <span class="jigsaw-cell-badge">第${les.num}課</span>
          <span class="jigsaw-cell-status ${isLit ? 'lit' : ''}">${statusTxt}</span>
        `;
      }
      cellBox.appendChild(head);

      // Animals inside this tile
      const animalsWrap = document.createElement('div');
      animalsWrap.className = 'jigsaw-cell-animals';
      const isTownMini = mode === 'town-full';
      const maxPerTile = isTownMini ? 4 : 99;
      let renderedCount = 0;

      (les.animals || []).forEach((animal) => {
        const residents = adopted.filter((entry) => entry.animalId === animal.id);
        const slots = (les.zoneSlots && les.zoneSlots[animal.id]) || [{ x: 50, y: 66 }];
        residents.forEach((entry, rIdx) => {
          if (renderedCount >= maxPerTile) return;
          renderedCount += 1;
          const baseSlot = slots[rIdx % slots.length];
          const cycle = Math.floor(rIdx / slots.length);
          const rawX = baseSlot.x + (cycle % 2 === 0 ? cycle * 3 : -cycle * 3);
          const rawY = baseSlot.y + cycle * 2.5;
          // Keep animals comfortably away from interlocking seam tabs
          const posX = Math.min(82, Math.max(18, rawX));
          const posY = Math.min(80, Math.max(38, rawY));
          const talentLv = Math.min(3, Math.max(0, Number(entry.talentLevel) || 0));

          if (isTownMini) {
            const mini = document.createElement('span');
            mini.className = 'jigsaw-mini-animal';
            mini.style.left = `${posX}%`;
            mini.style.top = `${posY}%`;
            mini.innerHTML = renderAnimalHtml(animal.id, entry.pose, talentLv);
            animalsWrap.appendChild(mini);
          } else {
            const sprite = document.createElement('button');
            sprite.type = 'button';
            sprite.className = `scenic-animal-sprite jigsaw-cell-animal ${mode === 'care-multi' ? 'is-compact' : ''} ${talentLv >= 3 ? 'talent-king' : ''}`.trim();
            sprite.style.left = `${posX}%`;
            sprite.style.top = `${posY}%`;
            sprite.dataset.uid = entry.uid;
            sprite.title = `${les.worldName || tileName}・${animal.name}`;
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
            animalsWrap.appendChild(sprite);
          }
        });
      });
      cellBox.appendChild(animalsWrap);

      if (mode !== 'care-single') {
        const foot = document.createElement('div');
        foot.className = 'jigsaw-cell-foot';
        foot.innerHTML = mode === 'town-full'
          ? `<span class="jigsaw-foot-title">${escapeAttr(les.title || tileName)}</span><span>${mastered.length}/${totalChars}字</span>`
          : `<span>🐾 ${adopted.length}隻</span><span>✍️ ${mastered.length}/${totalChars}</span>`;
        cellBox.appendChild(foot);
      }

      if (onSelectLesson && mode !== 'care-single') {
        cellBox.classList.add('is-clickable');
        cellBox.addEventListener('click', () => {
          onSelectLesson(les);
        });
      }

      overlay.appendChild(cellBox);
    });

    wrap.appendChild(overlay);
    return wrap;
  }

  return {
    BOARD_W,
    BOARD_H,
    getTownImageUrl,
    getGridDims,
    getLessonCell,
    clusterAdjacentPieces,
    formatClusterSummary,
    createClusterElement
  };
})();
