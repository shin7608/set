// Solo Set Board Game - Core Game Logic & UI Manager

(function() {
    // 1. Color and Hex configurations (Vibrant Neon tones)
    const COLORS_HEX = {
        0: '#ff3366', // 0: Neon Red/Pink
        1: '#00e676', // 1: Neon Green
        2: '#b300ff'  // 2: Neon Purple
    };

    // Card attribute definitions
    // shape: 0 (Oval), 1 (Squiggle), 2 (Diamond)
    // color: 0 (Red), 1 (Green), 2 (Purple)
    // number: 0 (1 count), 1 (2 count), 2 (3 count)
    // shading: 0 (Solid), 1 (Striped), 2 (Open)

    // Game state variables
    let deck = [];
    let board = []; // 15 slots containing card objects or null
    let selectedIndices = [];
    let setsFoundCount = 0;
    let secondsElapsed = 0;
    let timerInterval = null;
    let hintTimeout = null;
    let matchedSetKeys = new Set(); // Track already matched sets on this board

    // DOM Elements
    const cardGrid = document.getElementById('card-grid');
    const deckCountEl = document.getElementById('deck-count');
    const setsCountEl = document.getElementById('sets-count');
    const timerEl = document.getElementById('game-timer');
    const historyList = document.getElementById('history-list');
    const historyBadge = document.getElementById('history-badge');
    const btnHint = document.getElementById('btn-hint');
    const btnReset = document.getElementById('btn-reset');
    const boardOverlay = document.getElementById('board-overlay');
    const overlayTitle = document.getElementById('overlay-title');
    const overlayDesc = document.getElementById('overlay-desc');
    const emptyHistoryMsg = document.getElementById('empty-history-message');

    // Answers Modal DOM Elements
    const btnAnswers = document.getElementById('btn-answers');
    const answersModal = document.getElementById('answers-modal');
    const btnCloseModal = document.getElementById('btn-close-modal');
    const answersList = document.getElementById('answers-list');

    // 2. Initialize SVG pattern definitions for striped shading
    function initGlobalPatterns() {
        const existingDefs = document.getElementById('global-patterns-defs');
        if (existingDefs) return;

        const defsContainer = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        defsContainer.setAttribute('id', 'global-patterns-defs');
        defsContainer.style.position = 'absolute';
        defsContainer.style.width = '0';
        defsContainer.style.height = '0';
        defsContainer.style.overflow = 'hidden';
        defsContainer.setAttribute('aria-hidden', 'true');

        const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');

        // Create stripe patterns for red, green, purple
        for (let i = 0; i < 3; i++) {
            const pattern = document.createElementNS('http://www.w3.org/2000/svg', 'pattern');
            pattern.setAttribute('id', `stripes-${i}`);
            pattern.setAttribute('width', '6');
            pattern.setAttribute('height', '6');
            pattern.setAttribute('patternTransform', 'rotate(45 0 0)');
            pattern.setAttribute('patternUnits', 'userSpaceOnUse');

            const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            line.setAttribute('x1', '0');
            line.setAttribute('y1', '0');
            line.setAttribute('x2', '0');
            line.setAttribute('y2', '6');
            line.setAttribute('stroke', COLORS_HEX[i]);
            line.setAttribute('stroke-width', '2');

            pattern.appendChild(line);
            defs.appendChild(pattern);
        }

        defsContainer.appendChild(defs);
        document.body.appendChild(defsContainer);
    }

    // 3. Deck Generator
    function generateDeck() {
        const newDeck = [];
        let id = 0;
        for (let shape = 0; shape < 3; shape++) {
            for (let color = 0; color < 3; color++) {
                for (let number = 0; number < 3; number++) {
                    for (let shading = 0; shading < 3; shading++) {
                        newDeck.push({ id: id++, shape, color, number, shading });
                    }
                }
            }
        }
        return newDeck;
    }

    // Fisher-Yates shuffle
    function shuffle(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }

    // 4. Set Checker Logic
    function checkIsSet(c1, c2, c3) {
        if (!c1 || !c2 || !c3) return false;
        
        const shapeSet = (c1.shape + c2.shape + c3.shape) % 3 === 0;
        const colorSet = (c1.color + c2.color + c3.color) % 3 === 0;
        const numberSet = (c1.number + c2.number + c3.number) % 3 === 0;
        const shadingSet = (c1.shading + c2.shading + c3.shading) % 3 === 0;
        
        return shapeSet && colorSet && numberSet && shadingSet;
    }

    // Search for sets on the board
    function getSetsOnBoard() {
        const sets = [];
        const len = board.length;
        for (let i = 0; i < len; i++) {
            if (!board[i]) continue;
            for (let j = i + 1; j < len; j++) {
                if (!board[j]) continue;
                for (let k = j + 1; k < len; k++) {
                    if (!board[k]) continue;
                    if (checkIsSet(board[i], board[j], board[k])) {
                        sets.push([i, j, k]);
                    }
                }
            }
        }
        return sets;
    }

    // 5. SVG Renderer for individual shapes
    function createShapeSVG(shapeType, colorType, shadingType) {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('viewBox', '0 0 100 38');

        const color = COLORS_HEX[colorType];
        let fillValue = 'none';
        let strokeValue = color;
        let strokeWidth = '2.5';

        if (shadingType === 0) { // Solid
            fillValue = color;
            strokeWidth = '0';
        } else if (shadingType === 1) { // Striped
            fillValue = `url(#stripes-${colorType})`;
            strokeWidth = '1.8';
        }

        let shapeElement;
        if (shapeType === 0) { // Oval
            shapeElement = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
            shapeElement.setAttribute('x', '4');
            shapeElement.setAttribute('y', '4');
            shapeElement.setAttribute('width', '92');
            shapeElement.setAttribute('height', '30');
            shapeElement.setAttribute('rx', '15');
            shapeElement.setAttribute('ry', '15');
        } else if (shapeType === 1) { // Squiggle
            shapeElement = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            // Smooth, beautifully styled wave path fitting within bounds
            shapeElement.setAttribute('d', 'M 20 8 C 32 1, 42 14, 58 10 C 72 6, 82 17, 88 26 C 92 32, 85 35, 75 31 C 60 25, 50 35, 36 31 C 22 27, 12 31, 8 22 C 5 13, 11 15, 20 8 Z');
        } else { // Diamond
            shapeElement = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
            shapeElement.setAttribute('points', '50,4 94,19 50,34 6,19');
        }

        shapeElement.setAttribute('fill', fillValue);
        shapeElement.setAttribute('stroke', strokeValue);
        shapeElement.setAttribute('stroke-width', strokeWidth);

        svg.appendChild(shapeElement);
        return svg;
    }

    // 6. Card Element Builder
    function createCardElement(card, index) {
        const cardDiv = document.createElement('div');
        cardDiv.className = 'card deal';
        cardDiv.dataset.index = index;

        // Animate entering
        cardDiv.style.animationDelay = `${(index % 5) * 50}ms`;

        // Card Index Indicator (1 to 15)
        const indexIndicator = document.createElement('span');
        indexIndicator.className = 'card-index';
        indexIndicator.textContent = `#${index + 1}`;
        cardDiv.appendChild(indexIndicator);

        if (card) {
            // Append 1, 2, or 3 shapes based on card.number
            const count = card.number + 1;
            for (let i = 0; i < count; i++) {
                cardDiv.appendChild(createShapeSVG(card.shape, card.color, card.shading));
            }
            cardDiv.addEventListener('click', () => handleCardClick(index));
        } else {
            // Empty placeholder slot
            cardDiv.classList.add('empty-slot');
            cardDiv.style.cursor = 'default';
            cardDiv.style.background = 'rgba(255, 255, 255, 0.01)';
            cardDiv.style.border = '1.5px dashed rgba(255, 255, 255, 0.04)';
            cardDiv.innerHTML = '';
        }

        return cardDiv;
    }

    // 7. Core Board Interaction Logic
    function handleCardClick(index) {
        // Clear active hint animations if any card is clicked
        clearHints();

        const card = board[index];
        if (!card) return;

        const selectedPos = selectedIndices.indexOf(index);
        
        if (selectedPos > -1) {
            // Already selected, deselect it
            selectedIndices.splice(selectedPos, 1);
            updateCardSelectionUI();
        } else {
            // Select card
            if (selectedIndices.length < 3) {
                selectedIndices.push(index);
                updateCardSelectionUI();

                // If we hit 3 selections, evaluate immediately
                if (selectedIndices.length === 3) {
                    evaluateSelection();
                }
            }
        }
    }

    // Update selection border highlights
    function updateCardSelectionUI() {
        const cards = cardGrid.querySelectorAll('.card');
        cards.forEach((cardEl, idx) => {
            if (selectedIndices.includes(idx)) {
                cardEl.classList.add('selected');
            } else {
                cardEl.classList.remove('selected');
            }
        });
    }

    // Evaluate the selected triplet
    function evaluateSelection() {
        const [i, j, k] = selectedIndices;
        const c1 = board[i];
        const c2 = board[j];
        const c3 = board[k];

        const cardsList = cardGrid.querySelectorAll('.card');
        const cardEl1 = cardsList[i];
        const cardEl2 = cardsList[j];
        const cardEl3 = cardsList[k];

        if (checkIsSet(c1, c2, c3)) {
            const setKey = [c1.id, c2.id, c3.id].sort((a,b) => a-b).join('-');
            if (matchedSetKeys.has(setKey)) {
                // Already matched
                cardEl1.classList.add('mismatch');
                cardEl2.classList.add('mismatch');
                cardEl3.classList.add('mismatch');

                showToast('이미 찾은 세트입니다! ⚠️', 'error');

                cardGrid.style.pointerEvents = 'none';

                setTimeout(() => {
                    cardEl1.classList.remove('mismatch');
                    cardEl2.classList.remove('mismatch');
                    cardEl3.classList.remove('mismatch');
                    
                    selectedIndices = [];
                    updateCardSelectionUI();
                    cardGrid.style.pointerEvents = 'auto';
                }, 550);
                return;
            }

            // SUCCESS - Trigger glow success animations
            cardEl1.classList.add('success');
            cardEl2.classList.add('success');
            cardEl3.classList.add('success');

            // Show toast message
            showToast('세트를 찾았습니다! 🎉', 'success');

            // Store matching key
            matchedSetKeys.add(setKey);

            // Record match details immediately
            setsFoundCount++;
            setsCountEl.textContent = setsFoundCount;

            // Record match in log
            recordMatchedSetLog(c1, c2, c3, [i + 1, j + 1, k + 1]);

            // Lock grid interactions momentarily during replacement animation
            cardGrid.style.pointerEvents = 'none';

            setTimeout(() => {
                // Remove success highlight and do NOT replace the cards
                cardEl1.classList.remove('success');
                cardEl2.classList.remove('success');
                cardEl3.classList.remove('success');
                
                selectedIndices = [];
                updateCardSelectionUI();
                cardGrid.style.pointerEvents = 'auto';
            }, 400);

        } else {
            // FAILURE - Shake animations
            cardEl1.classList.add('mismatch');
            cardEl2.classList.add('mismatch');
            cardEl3.classList.add('mismatch');

            // Show toast message
            showToast('틀렸습니다! 세트가 아닙니다. ❌', 'error');

            cardGrid.style.pointerEvents = 'none';

            setTimeout(() => {
                cardEl1.classList.remove('mismatch');
                cardEl2.classList.remove('mismatch');
                cardEl3.classList.remove('mismatch');
                
                selectedIndices = [];
                updateCardSelectionUI();
                cardGrid.style.pointerEvents = 'auto';
            }, 550);
        }
    }

    // Replace the 3 matched cards on the board
    function replaceMatchedCards(indices) {
        indices.forEach(idx => {
            if (deck.length > 0) {
                board[idx] = deck.pop();
            } else {
                board[idx] = null; // No cards left in the deck, leave space blank
            }
        });
        deckCountEl.textContent = deck.length;
    }

    // 8. Board States (No Sets check and reshuffle)
    function checkBoardStateAndRegroup() {
        // Count active cards
        const activeCardsCount = board.filter(c => c !== null).length;
        if (activeCardsCount === 0) {
            handleGameOver();
            return;
        }

        const availableSets = getSetsOnBoard();

        if (availableSets.length === 0) {
            // No sets are available on the board!
            if (deck.length > 0) {
                // Show regroup overlay, shuffle deck back together
                showOverlay('NO SETS AVAILABLE', 'Reshuffling board cards back into the deck...');
                
                setTimeout(() => {
                    // Put all board cards back into deck
                    board.forEach(card => {
                        if (card) deck.push(card);
                    });
                    
                    board = [];
                    shuffle(deck);
                    
                    // Redeal 15 cards
                    dealInitialBoard();
                    hideOverlay();
                    
                    // Check again recursively
                    checkBoardStateAndRegroup();
                }, 1500);
            } else {
                // Deck is empty and no sets left: game over
                handleGameOver();
            }
        }
    }

    // Handle Game End Screen
    function handleGameOver() {
        clearInterval(timerInterval);
        showOverlay('CONGRATULATIONS!', `You found all possible sets!<br>Total Sets: ${setsFoundCount}<br>Time: ${timerEl.textContent}`);
    }

    // 9. Side Panel - Discovered Set Logger
    function recordMatchedSetLog(c1, c2, c3, indicesArr) {
        // Hide initial empty message
        if (emptyHistoryMsg) {
            emptyHistoryMsg.style.display = 'none';
        }

        const logItem = document.createElement('div');
        logItem.className = 'matched-set-item';

        const header = document.createElement('div');
        header.className = 'set-header';
        
        const indexText = document.createElement('span');
        indexText.textContent = `SET #${setsFoundCount}`;
        
        const timestampText = document.createElement('span');
        timestampText.className = 'set-time';
        timestampText.textContent = timerEl.textContent;

        header.appendChild(indexText);
        header.appendChild(timestampText);
        logItem.appendChild(header);

        // Previews row
        const previewRow = document.createElement('div');
        previewRow.className = 'set-cards-preview';

        [c1, c2, c3].forEach(card => {
            const previewBox = document.createElement('div');
            previewBox.className = 'mini-card-preview';
            
            // Build mini preview card (we only render 1 shape in the log for neat spacing)
            const miniSvg = createShapeSVG(card.shape, card.color, card.shading);
            previewBox.appendChild(miniSvg);
            previewRow.appendChild(previewBox);
        });

        logItem.appendChild(previewRow);

        // Positions logs text
        const logPositions = document.createElement('div');
        logPositions.className = 'set-index-log';
        logPositions.textContent = `위치: [${indicesArr.join(', ')}]`;
        logItem.appendChild(logPositions);

        // Prepend to show latest on top
        historyList.insertBefore(logItem, historyList.firstChild);
        historyBadge.textContent = setsFoundCount;
    }

    // 10. Timer controls
    function startTimer() {
        clearInterval(timerInterval);
        secondsElapsed = 0;
        timerEl.textContent = '00:00';
        timerInterval = setInterval(() => {
            secondsElapsed++;
            const minutes = Math.floor(secondsElapsed / 60);
            const seconds = secondsElapsed % 60;
            const formattedMin = minutes.toString().padStart(2, '0');
            const formattedSec = seconds.toString().padStart(2, '0');
            timerEl.textContent = `${formattedMin}:${formattedSec}`;
        }, 1000);
    }

    // 11. Hint Mechanism
    function showHint() {
        // Clear any previous hint highlights
        clearHints();

        const sets = getSetsOnBoard();
        if (sets.length > 0) {
            // Select the first set from list
            const targetSet = sets[0];
            const cardsList = cardGrid.querySelectorAll('.card');

            // Apply pulsing hint animation class
            targetSet.forEach(idx => {
                if (cardsList[idx]) {
                    cardsList[idx].classList.add('hint-glow');
                }
            });

            // Auto-clear hint after 3 seconds
            hintTimeout = setTimeout(() => {
                clearHints();
            }, 3000);
        } else {
            // This case is guarded by auto-shuffle, but in case deck is empty
            alert('현재 화면에 더 이상 세트가 존재하지 않습니다!');
        }
    }

    function clearHints() {
        if (hintTimeout) {
            clearTimeout(hintTimeout);
            hintTimeout = null;
        }
        const cardsList = cardGrid.querySelectorAll('.card');
        cardsList.forEach(cardEl => {
            cardEl.classList.remove('hint-glow');
        });
    }

    // 12. Helper Screen Overlays
    function showOverlay(title, description) {
        overlayTitle.innerHTML = title;
        overlayDesc.innerHTML = description;
        boardOverlay.classList.remove('hidden');
    }

    function hideOverlay() {
        boardOverlay.classList.add('hidden');
    }

    // Answers Modal display logic
    function openAnswersModal() {
        answersList.innerHTML = '';
        const sets = getSetsOnBoard();
        
        if (sets.length === 0) {
            const noSetsMsg = document.createElement('div');
            noSetsMsg.className = 'empty-history-message';
            noSetsMsg.textContent = '현재 카드 구성에서 조합할 수 있는 세트가 없습니다.';
            answersList.appendChild(noSetsMsg);
        } else {
            sets.forEach((set, index) => {
                const [i, j, k] = set;
                const c1 = board[i];
                const c2 = board[j];
                const c3 = board[k];
                
                const setItem = document.createElement('div');
                setItem.className = 'answer-set-item';
                
                const title = document.createElement('div');
                title.className = 'answer-set-title';
                title.textContent = `SET #${index + 1} (위치: [${i + 1}, ${j + 1}, ${k + 1}])`;
                setItem.appendChild(title);
                
                const previewRow = document.createElement('div');
                previewRow.className = 'set-cards-preview';
                
                [c1, c2, c3].forEach(card => {
                    const previewBox = document.createElement('div');
                    previewBox.className = 'mini-card-preview';
                    previewBox.appendChild(createShapeSVG(card.shape, card.color, card.shading));
                    previewRow.appendChild(previewBox);
                });
                
                setItem.appendChild(previewRow);
                answersList.appendChild(setItem);
            });
        }
        
        answersModal.classList.remove('hidden');
    }

    function closeAnswersModal() {
        answersModal.classList.add('hidden');
    }

    // Toast Alert Notification helper
    function showToast(message, type = 'success') {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.innerHTML = message;
        
        let container = document.getElementById('toast-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'toast-container';
            document.body.appendChild(container);
        }
        
        container.appendChild(toast);
        
        // Trigger transition
        setTimeout(() => {
            toast.classList.add('show');
        }, 10);
        
        // Remove toast
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => {
                toast.remove();
            }, 300);
        }, 2000);
    }

    // 13. Game Initialization & Deals
    function dealInitialBoard() {
        for (let i = 0; i < 15; i++) {
            if (deck.length > 0) {
                board.push(deck.pop());
            } else {
                board.push(null);
            }
        }
        deckCountEl.textContent = deck.length;
    }

    function renderBoard() {
        cardGrid.innerHTML = '';
        board.forEach((card, index) => {
            const cardEl = createCardElement(card, index);
            cardGrid.appendChild(cardEl);
        });
    }

    function resetGame() {
        // Clear timer and states
        clearInterval(timerInterval);
        clearHints();
        closeAnswersModal();
        
        deck = [];
        board = [];
        selectedIndices = [];
        setsFoundCount = 0;
        matchedSetKeys.clear();
        
        setsCountEl.textContent = '0';
        historyBadge.textContent = '0';
        historyList.innerHTML = '';
        
        if (emptyHistoryMsg) {
            emptyHistoryMsg.style.display = 'block';
            historyList.appendChild(emptyHistoryMsg);
        }

        hideOverlay();

        // Regenerate and reshuffle
        deck = generateDeck();
        shuffle(deck);

        // Deal and render
        dealInitialBoard();
        renderBoard();

        // Verify starting position contains sets
        checkBoardStateAndRegroup();

        // Start timer
        startTimer();
    }

    // Event Bindings
    btnHint.addEventListener('click', showHint);
    btnReset.addEventListener('click', resetGame);
    btnAnswers.addEventListener('click', openAnswersModal);
    btnCloseModal.addEventListener('click', closeAnswersModal);
    
    // Close modal when clicking outside modal-content
    answersModal.addEventListener('click', (e) => {
        if (e.target === answersModal) {
            closeAnswersModal();
        }
    });

    // 14. Kickstart application on load
    function init() {
        initGlobalPatterns();
        resetGame();
    }

    // Start
    window.addEventListener('DOMContentLoaded', init);

})();
