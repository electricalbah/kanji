// Automatically detect if accessing from external device (like iPhone)
// Use window.location.hostname to get the actual server address
// Can be overridden by setting window.BACKEND_API_URL before loading this script
const API_URL = window.APP_CONFIG ? window.APP_CONFIG.getApiUrl() : `http://${window.location.hostname}:5001/api`;

let currentGrade = null;
let currentQuiz = null;
let currentQuestionIndex = 0;
let sessionId = null;
let score = 0;
let currentTheme = 'cloud'; // Default theme
let currentLanguage = 'en'; // Default language

// Grade emojis for visual appeal
const gradeEmojis = ['📖', '📝', '📚', '📕', '📗', '📘'];

// Translation dictionary
const translations = {
    en: {
        subtitle: 'Select a grade to start learning kanji!',
        back: '← Back',
        question: 'Question',
        quizComplete: '🎉 Quiz Complete!',
        correct: 'Correct',
        tryAgain: 'Try Again',
        backToGrades: 'Back to Grades',
        continueJourney: '➡️ Continue Journey',
        retry: '🔄 Retry',
        gradeCompleted: '🎉 Grade Completed! 🎉',
        backToHome: '🏠 Back to Grades',
        greatJob: 'Great job! Click the button above to continue to the next stage →',
        needHigher: 'Need 90% or higher to advance. Keep trying! 💪',
        overallProgress: '📊 Overall Progress',
        totalAnswered: 'Total Answered:',
        totalCorrect: 'Total Correct:',
        overallAccuracy: 'Overall Accuracy:',
        questions: 'questions',
        journeyProgress: '🗺️ Journey Progress',
        complete: '✓ Complete',
        clickToStart: '▶ Click to Start',
        locked: 'Locked',
        kanjiMastered: 'kanji mastered',
        stagesCompleted: 'stages completed',
        year: 'Year',
        kanji: 'kanji',
        comingSoon: '🚧 Coming Soon',
        stage: 'Stage',
        // Theme names (50 themes)
        'Seedling Valley': 'Seedling Valley',
        'Bamboo Grove': 'Bamboo Grove',
        'Morning Dew': 'Morning Dew',
        'Rising Sun': 'Rising Sun',
        'Butterfly Garden': 'Butterfly Garden',
        'Maple Forest': 'Maple Forest',
        'Crystal Cave': 'Crystal Cave',
        'Firefly Meadow': 'Firefly Meadow',
        'Snow Peak': 'Snow Peak',
        'Sakura Path': 'Sakura Path',
        'Koi Pond': 'Koi Pond',
        'Mystic Forest': 'Mystic Forest',
        'Moon Temple': 'Moon Temple',
        'Ocean Depths': 'Ocean Depths',
        'Phoenix Nest': 'Phoenix Nest',
        'Lotus Lake': 'Lotus Lake',
        'Wind Shrine': 'Wind Shrine',
        'Star Bridge': 'Star Bridge',
        'Thunder Castle': 'Thunder Castle',
        'Jade Garden': 'Jade Garden',
        'Rainbow Falls': 'Rainbow Falls',
        "Dragon's Lair": "Dragon's Lair",
        'Cloud Palace': 'Cloud Palace',
        'Turtle Island': 'Turtle Island',
        'Golden Pavilion': 'Golden Pavilion',
        'Tiger Valley': 'Tiger Valley',
        'Crane Harbor': 'Crane Harbor',
        'Sunset Peak': 'Sunset Peak',
        'Lantern Path': 'Lantern Path',
        'Bamboo Temple': 'Bamboo Temple',
        'Frost Cave': 'Frost Cave',
        'Blossom Hill': 'Blossom Hill',
        'Eagle Summit': 'Eagle Summit',
        'Pearl Bay': 'Pearl Bay',
        'Autumn Grove': 'Autumn Grove',
        'Silver Waterfall': 'Silver Waterfall',
        'Wisdom Tower': 'Wisdom Tower',
        'Spirit Mountain': 'Spirit Mountain',
        'Coral Reef': 'Coral Reef',
        'Thunder Peak': 'Thunder Peak',
        'Harmony Gardens': 'Harmony Gardens',
        'Zodiac Shrine': 'Zodiac Shrine',
        'Warrior Dojo': 'Warrior Dojo',
        'Zen Circle': 'Zen Circle',
        'Eternal Spring': 'Eternal Spring',
        'Ninja Village': 'Ninja Village',
        'Samurai Fort': 'Samurai Fort',
        "Emperor's Palace": "Emperor's Palace",
        'Divine Peak': 'Divine Peak',
        "Master's Summit": "Master's Summit",
        // Theme button labels
        'Clouds': 'Clouds',
        'Ocean': 'Ocean',
        'Forest': 'Forest'
    },
    ja: {
        subtitle: 'グレードを選択して漢字の学習を始めましょう！',
        back: '← 戻る',
        question: '質問',
        quizComplete: '🎉 クイズ完了！',
        correct: '正解',
        tryAgain: 'もう一度',
        backToGrades: 'グレード選択へ',
        continueJourney: '➡️ 次のステージへ',
        retry: '🔄 やり直す',
        gradeCompleted: '🎉 グレード完了！🎉',
        backToHome: '🏠 グレード選択へ',
        greatJob: 'よくできました！上のボタンをクリックして次のステージへ →',
        needHigher: '次に進むには90%以上必要です。頑張りましょう！💪',
        overallProgress: '📊 全体の進捗',
        totalAnswered: '合計回答数：',
        totalCorrect: '合計正解数：',
        overallAccuracy: '全体の正確さ：',
        questions: '問',
        journeyProgress: '🗺️ 学習の進捗',
        complete: '✓ 完了',
        clickToStart: '▶ クリックして開始',
        locked: 'ロック中',
        kanjiMastered: '漢字マスター',
        stagesCompleted: 'ステージ完了',
        year: '年',
        kanji: '漢字',
        comingSoon: '🚧 準備中',
        stage: 'ステージ',
        // Theme names (50 themes)
        'Seedling Valley': '苗の谷',
        'Bamboo Grove': '竹林',
        'Morning Dew': '朝露',
        'Rising Sun': '昇る太陽',
        'Butterfly Garden': '蝶の庭',
        'Maple Forest': '紅葉の森',
        'Crystal Cave': '水晶洞窟',
        'Firefly Meadow': '蛍の草原',
        'Snow Peak': '雪の頂',
        'Sakura Path': '桜の道',
        'Koi Pond': '鯉の池',
        'Mystic Forest': '神秘の森',
        'Moon Temple': '月の神殿',
        'Ocean Depths': '海の深み',
        'Phoenix Nest': '不死鳥の巣',
        'Lotus Lake': '蓮の湖',
        'Wind Shrine': '風の社',
        'Star Bridge': '星の橋',
        'Thunder Castle': '雷の城',
        'Jade Garden': '翡翠の庭',
        'Rainbow Falls': '虹の滝',
        "Dragon's Lair": '龍の隠れ家',
        'Cloud Palace': '雲の宮殿',
        'Turtle Island': '亀の島',
        'Golden Pavilion': '金閣',
        'Tiger Valley': '虎の谷',
        'Crane Harbor': '鶴の港',
        'Sunset Peak': '夕日の頂',
        'Lantern Path': '灯籠の道',
        'Bamboo Temple': '竹の寺',
        'Frost Cave': '霜の洞窟',
        'Blossom Hill': '花の丘',
        'Eagle Summit': '鷲の頂',
        'Pearl Bay': '真珠の湾',
        'Autumn Grove': '秋の林',
        'Silver Waterfall': '銀の滝',
        'Wisdom Tower': '智恵の塔',
        'Spirit Mountain': '霊山',
        'Coral Reef': '珊瑚礁',
        'Thunder Peak': '雷鳴の頂',
        'Harmony Gardens': '調和の庭',
        'Zodiac Shrine': '干支の社',
        'Warrior Dojo': '武士道場',
        'Zen Circle': '禅の円',
        'Eternal Spring': '永遠の泉',
        'Ninja Village': '忍者の里',
        'Samurai Fort': '侍の砦',
        "Emperor's Palace": '皇帝の宮殿',
        'Divine Peak': '神聖な頂',
        "Master's Summit": '達人の頂',
        // Theme button labels
        'Clouds': '雲',
        'Ocean': '海',
        'Forest': '森'
    }
};

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    loadLanguage();
    loadTheme();
    loadGrades();
    setupEventListeners();
    setupThemeListeners();
    setupLanguageListener();
    createBackgroundAnimation();
});

function setupEventListeners() {
    document.getElementById('back-btn').addEventListener('click', backToGrades);
    // Note: retry-btn click handler is dynamically set in showResults()
    document.getElementById('home-btn').addEventListener('click', backToGrades);
}

async function loadGrades() {
    try {
        const response = await fetch(`${API_URL}/grades`);
        const grades = await response.json();

        const gradeGrid = document.getElementById('grade-grid');
        gradeGrid.innerHTML = '';

        grades.forEach((grade, index) => {
            const card = document.createElement('div');
            card.className = 'grade-card';

            // Check if grade has kanji
            if (grade.kanji_count === 0) {
                card.classList.add('coming-soon');
                card.innerHTML = `
                    <div class="grade-emoji">${gradeEmojis[index] || '📙'}</div>
                    <div class="grade-title">${grade.grade_name}</div>
                    <div class="grade-subtitle">${t('year')} ${grade.grade_number}</div>
                    <div class="coming-soon-badge">${t('comingSoon')}</div>
                `;
            } else {
                card.innerHTML = `
                    <div class="grade-emoji">${gradeEmojis[index] || '📙'}</div>
                    <div class="grade-title">${grade.grade_name}</div>
                    <div class="grade-subtitle">${t('year')} ${grade.grade_number}</div>
                    <div class="kanji-count">${grade.kanji_count} ${t('kanji')}</div>
                `;
                card.addEventListener('click', () => startQuiz(grade.id, grade.grade_number));
            }

            gradeGrid.appendChild(card);
        });
    } catch (error) {
        console.error('Error loading grades:', error);
        showError('Failed to load grades. Please check if the backend is running.');
    }
}

async function startQuiz(gradeId, gradeNumber, existingSessionId = null) {
    currentGrade = gradeId;
    score = 0;
    currentQuestionIndex = 0;

    try {
        // Use existing session or create new one
        if (existingSessionId) {
            sessionId = existingSessionId;
        } else {
            const sessionResponse = await fetch(`${API_URL}/quiz/session`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ grade_id: gradeId })
            });
            const sessionData = await sessionResponse.json();
            sessionId = sessionData.session_id;

            // For new sessions, show Journey Progress screen first
            await showJourneyProgressStart(gradeId);
            return; // Journey progress will call startQuizFromStage when ready
        }

        // Load quiz questions (exclude already answered if continuing)
        const quizUrl = existingSessionId
            ? `${API_URL}/quiz/${gradeId}?count=10&session_id=${sessionId}`
            : `${API_URL}/quiz/${gradeId}?count=10`;
        const quizResponse = await fetch(quizUrl);
        currentQuiz = await quizResponse.json();

        showScreen('quiz-screen');
        displayQuestion();
    } catch (error) {
        console.error('Error starting quiz:', error);
        showError('Failed to start quiz. Please try again.');
    }
}

function displayQuestion() {
    if (currentQuestionIndex >= currentQuiz.questions.length) {
        completeQuiz();
        return;
    }

    const question = currentQuiz.questions[currentQuestionIndex];
    const totalQuestions = currentQuiz.questions.length;

    // Update progress
    const progress = ((currentQuestionIndex) / totalQuestions) * 100;
    document.getElementById('progress-fill').style.width = `${progress}%`;
    document.getElementById('progress-text').textContent = `${currentQuestionIndex}/${totalQuestions}`;

    // Update question display
    document.getElementById('question-number').textContent = `${t('question')} ${currentQuestionIndex + 1}`;
    document.getElementById('reading-display').textContent = question.reading;

    // Display onyomi reading if available
    const onyomiDisplay = document.getElementById('onyomi-display');
    if (question.onyomi) {
        onyomiDisplay.textContent = `(${question.onyomi})`;
        onyomiDisplay.style.display = 'block';
    } else {
        onyomiDisplay.style.display = 'none';
    }

    document.getElementById('meaning-display').textContent = question.meaning;

    // Display options
    const optionsGrid = document.getElementById('options-grid');
    optionsGrid.innerHTML = '';

    question.options.forEach(option => {
        const button = document.createElement('button');
        button.className = 'option-btn';
        button.textContent = option.character;
        button.addEventListener('click', () => selectAnswer(option, button));
        optionsGrid.appendChild(button);
    });
}

async function selectAnswer(option, button) {
    const question = currentQuiz.questions[currentQuestionIndex];
    const isCorrect = option.is_correct;

    // Disable all buttons
    const allButtons = document.querySelectorAll('.option-btn');
    allButtons.forEach(btn => btn.disabled = true);

    // Visual feedback
    if (isCorrect) {
        button.classList.add('correct');
        score++;
    } else {
        button.classList.add('incorrect');
        // Highlight the correct answer
        allButtons.forEach((btn, index) => {
            if (question.options[index].is_correct) {
                btn.classList.add('correct');
            }
        });
    }

    // Submit answer to backend
    try {
        await fetch(`${API_URL}/quiz/session/${sessionId}/answer`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                kanji_id: question.kanji_id,
                is_correct: isCorrect
            })
        });
    } catch (error) {
        console.error('Error submitting answer:', error);
    }

    // Move to next question after delay
    setTimeout(() => {
        currentQuestionIndex++;
        displayQuestion();
    }, 1500);
}

async function completeQuiz() {
    try {
        const response = await fetch(`${API_URL}/quiz/session/${sessionId}/complete`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            }
        });
        const result = await response.json();

        // Update progress to 100%
        document.getElementById('progress-fill').style.width = '100%';
        document.getElementById('progress-text').textContent =
            `${currentQuiz.questions.length}/${currentQuiz.questions.length}`;

        // Show results
        setTimeout(() => {
            showResults(result);
        }, 1000);
    } catch (error) {
        console.error('Error completing quiz:', error);
        showResults({
            score: score,
            total_questions: currentQuiz.questions.length,
            percentage: Math.round((score / currentQuiz.questions.length) * 100),
            should_advance: false,
            all_completed: false
        });
    }
}

function showResults(result) {
    console.log('Quiz Results:', result);

    // Check for grade completion FIRST before showing anything
    if (result.all_completed) {
        // All kanji in grade completed! Show victory animation
        showVictoryAnimation(currentGrade);
        return; // Don't show normal results screen
    }

    // Show the results screen FIRST
    showScreen('results-screen');

    // Restore the results card HTML structure (in case it was modified by journey start screen)
    const resultsCard = document.querySelector('.results-card');
    resultsCard.innerHTML = `
        <h2 data-i18n="quizComplete">🎉 Quiz Complete!</h2>
        <div class="score-display">
            <div class="score-circle">
                <span id="final-score">0</span>
                <span class="score-total">/ <span id="total-questions">0</span></span>
            </div>
        </div>
        <div class="percentage-display" id="percentage-display">0%</div>
        <div class="results-actions">
            <button id="retry-btn" class="btn-primary" data-i18n="tryAgain">Try Again</button>
            <button id="home-btn" class="btn-secondary" data-i18n="backToGrades">Back to Grades</button>
        </div>
    `;

    // Now update the content
    document.getElementById('final-score').textContent = result.score;
    document.getElementById('total-questions').textContent = result.total_questions;

    const percentage = result.percentage || Math.round((result.score / result.total_questions) * 100);
    document.getElementById('percentage-display').textContent = `${percentage}% Correct`;

    // Display cumulative scores if available
    if (result.cumulative_score !== undefined && result.cumulative_total !== undefined) {
        displayCumulativeScores(result);
    }

    // Always show stage map if we have stage data (regardless of score)
    if (result.stage_themes && result.total_stages) {
        console.log('Displaying stage map with data:', result);
        displayStageMap(result);
    } else {
        console.log('No stage data available:', result);
    }

    // Update retry button based on results
    const retryBtn = document.getElementById('retry-btn');
    const homeBtn = document.getElementById('home-btn');

    if (result.should_advance) {
        // Score >= 90% - advance to next stage
        retryBtn.textContent = t('continueJourney');
        retryBtn.onclick = () => continueToNextStage(result);
        homeBtn.style.display = 'inline-block';

        // Add helper text
        const helperText = document.createElement('p');
        helperText.className = 'helper-text';
        helperText.style.marginTop = '10px';
        helperText.style.color = '#666';
        helperText.style.fontSize = '0.9em';
        helperText.textContent = t('greatJob');

        const existingHelper = document.querySelector('.helper-text');
        if (existingHelper) {
            existingHelper.remove();
        }

        document.querySelector('.results-actions').appendChild(helperText);
    } else {
        // Score < 90% - retry same stage
        retryBtn.textContent = t('retry');
        retryBtn.onclick = retryQuiz;
        homeBtn.style.display = 'inline-block';

        // Add message about needing 90%
        const helperText = document.createElement('p');
        helperText.className = 'helper-text';
        helperText.style.marginTop = '10px';
        helperText.style.color = '#e67e22';
        helperText.style.fontSize = '0.9em';
        helperText.textContent = t('needHigher');

        const existingHelper = document.querySelector('.helper-text');
        if (existingHelper) {
            existingHelper.remove();
        }

        document.querySelector('.results-actions').appendChild(helperText);
    }
}

function displayCumulativeScores(result) {
    // Remove existing cumulative display
    const existingCumulative = document.querySelector('.cumulative-scores');
    if (existingCumulative) {
        existingCumulative.remove();
    }

    const cumulativeDiv = document.createElement('div');
    cumulativeDiv.className = 'cumulative-scores';

    const cumulativeTitle = document.createElement('h3');
    cumulativeTitle.textContent = t('overallProgress');
    cumulativeTitle.style.fontSize = '1.3em';
    cumulativeTitle.style.color = '#333';
    cumulativeTitle.style.marginBottom = '15px';

    const cumulativeStats = document.createElement('div');
    cumulativeStats.className = 'cumulative-stats';
    cumulativeStats.innerHTML = `
        <div class="stat-item">
            <span class="stat-label">${t('totalAnswered')}</span>
            <span class="stat-value">${result.cumulative_total} ${t('questions')}</span>
        </div>
        <div class="stat-item">
            <span class="stat-label">${t('totalCorrect')}</span>
            <span class="stat-value">${result.cumulative_score} ${t('questions')}</span>
        </div>
        <div class="stat-item">
            <span class="stat-label">${t('overallAccuracy')}</span>
            <span class="stat-value stat-highlight">${result.cumulative_percentage}%</span>
        </div>
    `;

    cumulativeDiv.appendChild(cumulativeTitle);
    cumulativeDiv.appendChild(cumulativeStats);

    // Insert after percentage display
    const percentageDiv = document.getElementById('percentage-display');
    percentageDiv.parentNode.insertBefore(cumulativeDiv, percentageDiv.nextSibling);
}

function continueToNextStage(result) {
    // Continue with same session to track progress
    startQuiz(currentGrade, null, sessionId);
}

function retryQuiz() {
    if (currentGrade) {
        // Continue with same session to maintain progress tracking
        startQuiz(currentGrade, null, sessionId);
    }
}

function backToGrades() {
    currentGrade = null;
    currentQuiz = null;
    currentQuestionIndex = 0;
    sessionId = null;
    score = 0;
    showScreen('grade-selection');
}

function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    document.getElementById(screenId).classList.add('active');
}

function showError(message) {
    alert(message);
}

function displayStageMap(result) {
    // Remove any existing stage map
    const existingMap = document.querySelector('.stage-map-container');
    if (existingMap) {
        existingMap.remove();
    }

    const percentageDiv = document.getElementById('percentage-display');
    const mapContainer = document.createElement('div');
    mapContainer.className = 'stage-map-container';

    const mapTitle = document.createElement('h3');
    mapTitle.className = 'stage-map-title';
    mapTitle.textContent = t('journeyProgress');
    mapContainer.appendChild(mapTitle);

    const stageGrid = document.createElement('div');
    stageGrid.className = 'stage-grid';

    result.stage_themes.forEach((stage, index) => {
        const stageNum = index + 1;
        const isCompleted = stageNum <= result.current_stage;
        const isCurrent = stageNum === result.current_stage + 1;
        const isLocked = stageNum > result.current_stage + 1;

        const stageCard = document.createElement('div');
        stageCard.className = 'stage-card';

        if (isCompleted) {
            stageCard.classList.add('completed');
        } else if (isCurrent) {
            stageCard.classList.add('current');
            // Make current stage clickable to start it
            stageCard.style.cursor = 'pointer';
            stageCard.style.webkitTapHighlightColor = 'rgba(102, 126, 234, 0.3)';
            stageCard.style.touchAction = 'manipulation';

            // Add both click and touch events for better mobile support
            const startNextStage = () => {
                console.log('Stage card clicked - starting next stage');
                continueToNextStage(result);
            };
            stageCard.addEventListener('click', startNextStage);
            stageCard.addEventListener('touchend', (e) => {
                e.preventDefault();
                startNextStage();
            });
        } else if (isLocked) {
            stageCard.classList.add('locked');
        }

        const stageIcon = document.createElement('div');
        stageIcon.className = 'stage-icon';
        stageIcon.textContent = isLocked ? '🔒' : stage.emoji;
        stageIcon.style.fontSize = '2em';

        const stageName = document.createElement('div');
        stageName.className = 'stage-name';
        stageName.textContent = t(stage.name);

        const stageNumber = document.createElement('div');
        stageNumber.className = 'stage-number';
        stageNumber.textContent = `${t('stage')} ${stageNum}`;

        const stageStatus = document.createElement('div');
        stageStatus.className = 'stage-status';
        if (isCompleted) {
            stageStatus.textContent = t('complete');
            stageStatus.style.color = '#4CAF50';
        } else if (isCurrent) {
            stageStatus.textContent = t('clickToStart');
            stageStatus.style.color = stage.color;
        } else {
            stageStatus.textContent = t('locked');
            stageStatus.style.color = '#999';
        }

        stageCard.appendChild(stageIcon);
        stageCard.appendChild(stageName);
        stageCard.appendChild(stageNumber);
        stageCard.appendChild(stageStatus);

        stageGrid.appendChild(stageCard);
    });

    mapContainer.appendChild(stageGrid);

    // Add summary
    const summary = document.createElement('p');
    summary.className = 'stage-summary';
    summary.textContent = `${result.completed_kanji}/${result.total_kanji} ${t('kanjiMastered')} • ${result.current_stage}/${result.total_stages} ${t('stagesCompleted')}`;
    mapContainer.appendChild(summary);

    percentageDiv.parentNode.insertBefore(mapContainer, percentageDiv.nextSibling);
}

// Theme Management Functions
function loadTheme() {
    const savedTheme = localStorage.getItem('kanjiQuizTheme') || 'cloud';
    currentTheme = savedTheme;
    applyTheme(savedTheme);
}

function setupThemeListeners() {
    const themeButtons = document.querySelectorAll('.theme-btn');
    themeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const theme = btn.dataset.theme;
            switchTheme(theme);
        });
    });
}

function switchTheme(theme) {
    currentTheme = theme;
    localStorage.setItem('kanjiQuizTheme', theme);
    applyTheme(theme);
    createBackgroundAnimation();

    // Update active button
    document.querySelectorAll('.theme-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.theme === theme) {
            btn.classList.add('active');
        }
    });
}

function applyTheme(theme) {
    document.body.className = '';
    document.body.classList.add(`theme-${theme}`);
}

function createBackgroundAnimation() {
    // Remove existing animation
    const existingBg = document.querySelector('.bg-animation');
    if (existingBg) {
        existingBg.remove();
    }

    const bgDiv = document.createElement('div');
    bgDiv.className = 'bg-animation';

    if (currentTheme === 'cloud') {
        // Create multiple floating clouds (increased from 6 to 15)
        for (let i = 0; i < 15; i++) {
            const cloud = document.createElement('div');
            cloud.className = 'cloud';
            cloud.style.width = `${80 + Math.random() * 60}px`;
            cloud.style.height = `${40 + Math.random() * 30}px`;
            cloud.style.top = `${Math.random() * 90}%`;
            cloud.style.left = `${-100 - Math.random() * 200}px`;
            cloud.style.animationDelay = `${Math.random() * 40}s`;
            cloud.style.animationDuration = `${20 + Math.random() * 20}s`;
            bgDiv.appendChild(cloud);
        }

        // Create flying birds (6 birds)
        for (let i = 0; i < 6; i++) {
            const bird = document.createElement('div');
            bird.className = 'bird';
            bird.style.top = `${10 + Math.random() * 50}%`;
            bird.style.left = `${-100 - Math.random() * 300}px`;
            bird.style.animationDelay = `${Math.random() * 25}s`;
            bird.style.animationDuration = `${20 + Math.random() * 15}s`;
            bgDiv.appendChild(bird);
        }
    } else if (currentTheme === 'sea') {
        // Create multiple waves
        for (let i = 0; i < 5; i++) {
            const wave = document.createElement('div');
            wave.className = 'wave';
            wave.style.bottom = `${i * 15}%`;
            wave.style.animationDelay = `${i * 0.5}s`;
            wave.style.animationDuration = `${6 + i * 0.5}s`;
            bgDiv.appendChild(wave);
        }

        // Create swimming fish (8 fish)
        const fishColors = [
            'rgba(255, 165, 0, 0.7)',    // Orange
            'rgba(255, 215, 0, 0.7)',    // Gold
            'rgba(0, 191, 255, 0.7)',    // Deep Sky Blue
            'rgba(255, 105, 180, 0.7)',  // Hot Pink
            'rgba(50, 205, 50, 0.7)',    // Lime Green
            'rgba(138, 43, 226, 0.7)',   // Blue Violet
            'rgba(255, 69, 0, 0.7)',     // Red Orange
            'rgba(0, 255, 255, 0.7)'     // Cyan
        ];

        for (let i = 0; i < 8; i++) {
            const fish = document.createElement('div');
            fish.className = 'fish';
            const color = fishColors[i];

            // Create fish with custom tail color
            fish.style.cssText = `
                background: ${color};
                top: ${20 + Math.random() * 60}%;
                left: ${-100 - Math.random() * 200}px;
                animation-delay: ${Math.random() * 20}s;
                animation-duration: ${15 + Math.random() * 15}s;
            `;

            // Create tail element with matching color
            const tail = document.createElement('div');
            tail.style.cssText = `
                position: absolute;
                right: -10px;
                top: 50%;
                transform: translateY(-50%);
                width: 0;
                height: 0;
                border-left: 12px solid ${color};
                border-top: 8px solid transparent;
                border-bottom: 8px solid transparent;
            `;
            fish.appendChild(tail);

            // Create eye
            const eye = document.createElement('div');
            eye.style.cssText = `
                position: absolute;
                left: 5px;
                top: 5px;
                width: 4px;
                height: 4px;
                background: rgba(0, 0, 0, 0.6);
                border-radius: 50%;
            `;
            fish.appendChild(eye);

            bgDiv.appendChild(fish);
        }
    } else if (currentTheme === 'forest') {
        // Create falling leaves (increased from 10 to 25)
        for (let i = 0; i < 25; i++) {
            const leaf = document.createElement('div');
            leaf.className = 'leaf';
            leaf.style.left = `${Math.random() * 100}%`;
            leaf.style.animationDelay = `${Math.random() * 20}s`;
            leaf.style.animationDuration = `${8 + Math.random() * 12}s`;

            // Vary leaf colors (different shades of green)
            const greenShades = [
                'rgba(139, 195, 74, 0.6)',
                'rgba(124, 179, 66, 0.6)',
                'rgba(104, 159, 56, 0.6)',
                'rgba(85, 139, 47, 0.6)',
                'rgba(76, 175, 80, 0.6)'
            ];
            leaf.style.background = greenShades[Math.floor(Math.random() * greenShades.length)];

            bgDiv.appendChild(leaf);
        }
    }

    document.body.insertBefore(bgDiv, document.body.firstChild);
}

// Language Management Functions
function loadLanguage() {
    const savedLanguage = localStorage.getItem('kanjiQuizLanguage') || 'en';
    currentLanguage = savedLanguage;
    document.getElementById('language-select').value = savedLanguage;
    applyLanguage(savedLanguage);
}

function setupLanguageListener() {
    document.getElementById('language-select').addEventListener('change', (e) => {
        const language = e.target.value;
        switchLanguage(language);
    });
}

function switchLanguage(language) {
    currentLanguage = language;
    localStorage.setItem('kanjiQuizLanguage', language);
    applyLanguage(language);

    // Reload grades to update their display with new language
    if (document.getElementById('grade-selection').classList.contains('active')) {
        loadGrades();
    }
}

function applyLanguage(language) {
    const trans = translations[language];

    // Update all elements with data-i18n attribute
    document.querySelectorAll('[data-i18n]').forEach(element => {
        const key = element.getAttribute('data-i18n');
        if (trans[key]) {
            element.textContent = trans[key];
        }
    });
}

function t(key) {
    return translations[currentLanguage][key] || key;
}

// Journey Progress Start Screen (shown when starting a new grade)
async function showJourneyProgressStart(gradeId) {
    try {
        // Fetch grade info to get total kanji
        const response = await fetch(`${API_URL}/grades`);
        const grades = await response.json();
        const currentGradeData = grades.find(g => g.id === gradeId);

        if (!currentGradeData) {
            throw new Error('Grade not found');
        }

        // Calculate total stages
        const totalStages = Math.ceil(currentGradeData.kanji_count / 10);

        // All 50 stage themes
        const allStageThemes = [
            {'name': 'Seedling Valley', 'emoji': '🌱', 'color': '#8BC34A'},
            {'name': 'Bamboo Grove', 'emoji': '🎋', 'color': '#7CB342'},
            {'name': 'Morning Dew', 'emoji': '💧', 'color': '#4DD0E1'},
            {'name': 'Rising Sun', 'emoji': '🌅', 'color': '#FF6F00'},
            {'name': 'Butterfly Garden', 'emoji': '🦋', 'color': '#AB47BC'},
            {'name': 'Maple Forest', 'emoji': '🍁', 'color': '#D32F2F'},
            {'name': 'Crystal Cave', 'emoji': '💎', 'color': '#00BCD4'},
            {'name': 'Firefly Meadow', 'emoji': '✨', 'color': '#FFD54F'},
            {'name': 'Snow Peak', 'emoji': '🏔️', 'color': '#81D4FA'},
            {'name': 'Sakura Path', 'emoji': '🌸', 'color': '#F48FB1'},
            {'name': 'Koi Pond', 'emoji': '🐟', 'color': '#FF9800'},
            {'name': 'Mystic Forest', 'emoji': '🌲', 'color': '#388E3C'},
            {'name': 'Moon Temple', 'emoji': '🌙', 'color': '#9575CD'},
            {'name': 'Ocean Depths', 'emoji': '🌊', 'color': '#0288D1'},
            {'name': 'Phoenix Nest', 'emoji': '🔥', 'color': '#FF5722'},
            {'name': 'Lotus Lake', 'emoji': '🪷', 'color': '#EC407A'},
            {'name': 'Wind Shrine', 'emoji': '🍃', 'color': '#66BB6A'},
            {'name': 'Star Bridge', 'emoji': '⭐', 'color': '#FDD835'},
            {'name': 'Thunder Castle', 'emoji': '⚡', 'color': '#FFA726'},
            {'name': 'Jade Garden', 'emoji': '🟢', 'color': '#26A69A'},
            {'name': 'Rainbow Falls', 'emoji': '🌈', 'color': '#42A5F5'},
            {'name': 'Dragon\'s Lair', 'emoji': '🐉', 'color': '#D32F2F'},
            {'name': 'Cloud Palace', 'emoji': '☁️', 'color': '#90CAF9'},
            {'name': 'Turtle Island', 'emoji': '🐢', 'color': '#26C6DA'},
            {'name': 'Golden Pavilion', 'emoji': '🏯', 'color': '#FFB300'},
            {'name': 'Tiger Valley', 'emoji': '🐯', 'color': '#FF6F00'},
            {'name': 'Crane Harbor', 'emoji': '🦢', 'color': '#B0BEC5'},
            {'name': 'Sunset Peak', 'emoji': '🌄', 'color': '#FF7043'},
            {'name': 'Lantern Path', 'emoji': '🏮', 'color': '#EF5350'},
            {'name': 'Bamboo Temple', 'emoji': '⛩️', 'color': '#E53935'},
            {'name': 'Frost Cave', 'emoji': '❄️', 'color': '#4FC3F7'},
            {'name': 'Blossom Hill', 'emoji': '🌺', 'color': '#F06292'},
            {'name': 'Eagle Summit', 'emoji': '🦅', 'color': '#8D6E63'},
            {'name': 'Pearl Bay', 'emoji': '🦪', 'color': '#80DEEA'},
            {'name': 'Autumn Grove', 'emoji': '🍂', 'color': '#FF8A65'},
            {'name': 'Silver Waterfall', 'emoji': '💦', 'color': '#4DD0E1'},
            {'name': 'Wisdom Tower', 'emoji': '📚', 'color': '#7986CB'},
            {'name': 'Spirit Mountain', 'emoji': '⛰️', 'color': '#78909C'},
            {'name': 'Coral Reef', 'emoji': '🪸', 'color': '#FF4081'},
            {'name': 'Thunder Peak', 'emoji': '🌩️', 'color': '#5C6BC0'},
            {'name': 'Harmony Gardens', 'emoji': '🎎', 'color': '#F06292'},
            {'name': 'Zodiac Shrine', 'emoji': '🎐', 'color': '#CE93D8'},
            {'name': 'Warrior Dojo', 'emoji': '🥋', 'color': '#424242'},
            {'name': 'Zen Circle', 'emoji': '🔴', 'color': '#E91E63'},
            {'name': 'Eternal Spring', 'emoji': '🌼', 'color': '#FFEB3B'},
            {'name': 'Ninja Village', 'emoji': '🥷', 'color': '#424242'},
            {'name': 'Samurai Fort', 'emoji': '⚔️', 'color': '#616161'},
            {'name': 'Emperor\'s Palace', 'emoji': '🏰', 'color': '#9C27B0'},
            {'name': 'Divine Peak', 'emoji': '🗻', 'color': '#E3F2FD'},
            {'name': 'Master\'s Summit', 'emoji': '👑', 'color': '#FFD700'}
        ];

        // Create mock result object for first stage
        const mockResult = {
            total_kanji: currentGradeData.kanji_count,
            completed_kanji: 0,
            remaining_kanji: currentGradeData.kanji_count,
            current_stage: 0,
            total_stages: totalStages,
            stage_themes: allStageThemes.slice(0, totalStages)
        };

        // Show results screen with journey progress
        showScreen('results-screen');

        // Clear results screen and show only journey progress
        document.querySelector('.results-card').innerHTML = `
            <h2>${currentGradeData.grade_name}</h2>
            <div class="percentage-display" id="journey-start-message" style="font-size: 1.5em; margin: 30px 0;">
                ${t('journeyProgress')}
            </div>
        `;

        // Use the existing displayStageMap function but modify for start
        displayStageMapForStart(mockResult, gradeId);

    } catch (error) {
        console.error('Error showing journey progress:', error);
        // Fallback: just start the quiz
        startQuizFromStage(currentGrade);
    }
}

function displayStageMapForStart(result, gradeId) {
    const resultsCard = document.querySelector('.results-card');

    const mapContainer = document.createElement('div');
    mapContainer.className = 'stage-map-container';

    const mapTitle = document.createElement('h3');
    mapTitle.className = 'stage-map-title';
    mapTitle.textContent = t('journeyProgress');
    mapContainer.appendChild(mapTitle);

    const stageGrid = document.createElement('div');
    stageGrid.className = 'stage-grid';

    result.stage_themes.forEach((stage, index) => {
        const stageNum = index + 1;
        const isCurrent = stageNum === 1; // First stage is current
        const isLocked = stageNum > 1;

        const stageCard = document.createElement('div');
        stageCard.className = 'stage-card';

        if (isCurrent) {
            stageCard.classList.add('current');
            stageCard.style.cursor = 'pointer';
            stageCard.style.webkitTapHighlightColor = 'rgba(102, 126, 234, 0.3)';
            stageCard.style.touchAction = 'manipulation';

            // Add click event to start the quiz
            const startStage = () => {
                console.log('Starting Stage 1');
                startQuizFromStage(gradeId);
            };
            stageCard.addEventListener('click', startStage);
            stageCard.addEventListener('touchend', (e) => {
                e.preventDefault();
                startStage();
            });
        } else if (isLocked) {
            stageCard.classList.add('locked');
        }

        const stageIcon = document.createElement('div');
        stageIcon.className = 'stage-icon';
        stageIcon.textContent = isLocked ? '🔒' : stage.emoji;
        stageIcon.style.fontSize = '2em';

        const stageName = document.createElement('div');
        stageName.className = 'stage-name';
        stageName.textContent = t(stage.name);

        const stageNumber = document.createElement('div');
        stageNumber.className = 'stage-number';
        stageNumber.textContent = `${t('stage')} ${stageNum}`;

        const stageStatus = document.createElement('div');
        stageStatus.className = 'stage-status';
        if (isCurrent) {
            stageStatus.textContent = t('clickToStart');
            stageStatus.style.color = stage.color;
        } else {
            stageStatus.textContent = t('locked');
            stageStatus.style.color = '#999';
        }

        stageCard.appendChild(stageIcon);
        stageCard.appendChild(stageName);
        stageCard.appendChild(stageNumber);
        stageCard.appendChild(stageStatus);

        stageGrid.appendChild(stageCard);
    });

    mapContainer.appendChild(stageGrid);

    // Add summary
    const summary = document.createElement('p');
    summary.className = 'stage-summary';
    summary.textContent = `${result.completed_kanji}/${result.total_kanji} ${t('kanjiMastered')} • ${result.current_stage}/${result.total_stages} ${t('stagesCompleted')}`;
    mapContainer.appendChild(summary);

    resultsCard.appendChild(mapContainer);

    // Add back button
    const backBtn = document.createElement('button');
    backBtn.className = 'btn-secondary';
    backBtn.textContent = t('back');
    backBtn.style.marginTop = '20px';
    backBtn.onclick = backToGrades;
    resultsCard.appendChild(backBtn);
}

async function startQuizFromStage(gradeId) {
    try {
        // Load quiz questions
        const quizUrl = `${API_URL}/quiz/${gradeId}?count=10&session_id=${sessionId}`;
        const quizResponse = await fetch(quizUrl);
        currentQuiz = await quizResponse.json();

        showScreen('quiz-screen');
        displayQuestion();
    } catch (error) {
        console.error('Error starting quiz from stage:', error);
        showError('Failed to start quiz. Please try again.');
    }
}

// Victory Animation for Grade Completion
async function showVictoryAnimation(completedGradeId) {
    // Create victory animation overlay
    const victoryDiv = document.createElement('div');
    victoryDiv.className = 'victory-animation';

    // Create battle scene
    const battleScene = document.createElement('div');
    battleScene.className = 'battle-scene';

    // Hero character
    const hero = document.createElement('div');
    hero.className = 'hero';
    hero.innerHTML = `
        <div class="hero-head"></div>
        <div class="hero-body"></div>
        <div class="hero-sword"></div>
    `;

    // Monster
    const monster = document.createElement('div');
    monster.className = 'monster';
    monster.innerHTML = `
        <div class="monster-horn"></div>
        <div class="monster-horn"></div>
        <div class="monster-body">
            <div class="monster-eye"></div>
            <div class="monster-eye"></div>
        </div>
    `;

    // Impact effect
    const impact = document.createElement('div');
    impact.className = 'impact-effect';

    battleScene.appendChild(hero);
    battleScene.appendChild(monster);
    battleScene.appendChild(impact);

    // Victory text
    const victoryText = document.createElement('div');
    victoryText.className = 'victory-text';
    victoryText.textContent = currentLanguage === 'ja' ? '勝利！' : 'VICTORY!';

    // Victory message
    const victoryMessage = document.createElement('div');
    victoryMessage.className = 'victory-message';
    victoryMessage.textContent = currentLanguage === 'ja'
        ? 'グレード完了！次のグレードへ進みます...'
        : 'Grade Complete! Moving to next grade...';

    // Next grade info
    const nextGradeInfo = document.createElement('div');
    nextGradeInfo.className = 'next-grade-info';

    // Fetch grades to find next grade
    try {
        const response = await fetch(`${API_URL}/grades`);
        const grades = await response.json();

        const currentGradeIndex = grades.findIndex(g => g.id === completedGradeId);
        const nextGrade = grades[currentGradeIndex + 1];

        if (nextGrade && nextGrade.kanji_count > 0) {
            nextGradeInfo.textContent = currentLanguage === 'ja'
                ? `次: ${nextGrade.grade_name} ➡️`
                : `Next: ${nextGrade.grade_name} ➡️`;
        } else {
            nextGradeInfo.textContent = currentLanguage === 'ja'
                ? '全グレード完了！'
                : 'All Grades Complete!';
        }

        victoryDiv.appendChild(battleScene);
        victoryDiv.appendChild(victoryText);
        victoryDiv.appendChild(victoryMessage);
        victoryDiv.appendChild(nextGradeInfo);

        document.body.appendChild(victoryDiv);

        // Auto-transition after 5 seconds
        setTimeout(() => {
            victoryDiv.remove();

            if (nextGrade && nextGrade.kanji_count > 0) {
                // Start next grade
                startQuiz(nextGrade.id, nextGrade.grade_number);
            } else {
                // All grades complete, go back to grade selection
                backToGrades();
            }
        }, 5000);

    } catch (error) {
        console.error('Error loading next grade:', error);
        // Fallback: just go back to grades after animation
        setTimeout(() => {
            victoryDiv.remove();
            backToGrades();
        }, 5000);
    }
}
