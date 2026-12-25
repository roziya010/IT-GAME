import { useCallback, useEffect, useRef, useState } from 'react';
import {
  getRankForScore,
  HINT_PENALTY,
  LEVELS,
  loadMissionHistory,
  MissionHistoryEntry,
  POINTS_PER_CORRECT,
  saveMissionHistory,
  TOTAL_QUESTIONS,
} from './data/gameData';
import { soundEngine } from './audio/soundEngine';
import { IntroScreen } from './components/IntroScreen';
import { AnswerOutcome, QuizStage } from './components/QuizStage';
import { DoorTransition } from './components/DoorTransition';
import { LevelStat, VictoryVaultScreen } from './components/VictoryVaultScreen';

type GamePhase = 'INTRO' | 'PLAYING' | 'DOOR_TRANSITION' | 'VICTORY';

export default function App() {
  const [phase, setPhase] = useState<GamePhase>('INTRO');
  const [levelIndex, setLevelIndex] = useState(0);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [unlockedLevels, setUnlockedLevels] = useState<number[]>([]);

  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [levelStats, setLevelStats] = useState<LevelStat[]>(() =>
    LEVELS.map((l) => ({
      levelId: l.id,
      code: l.code,
      titleEn: l.titleEn,
      correct: 0,
      total: l.questions.length,
    }))
  );

  const [outcome, setOutcome] = useState<AnswerOutcome>('idle');
  const [selectedOptionIndex, setSelectedOptionIndex] = useState<number | null>(null);
  const [hintVisible, setHintVisible] = useState(false);

  const currentLevel = LEVELS[levelIndex];
  const currentQuestion = currentLevel.questions[questionIndex];

  const [timeRemaining, setTimeRemaining] = useState(currentQuestion.timeLimitSec);
  const missionStartMsRef = useRef<number>(Date.now());
  const [missionDurationSec, setMissionDurationSec] = useState(0);

  // Audio controls state synced with soundEngine
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [sfxEnabled, setSfxEnabled] = useState(true);
  const [volume, setVolume] = useState(0.65);
  const [history, setHistory] = useState<MissionHistoryEntry[]>(() =>
    typeof window !== 'undefined' ? loadMissionHistory() : []
  );

  // Cleanup audio loops on unmount
  useEffect(() => {
    return () => {
      soundEngine.setMusicMood('off');
    };
  }, []);

  // Countdown timer for active question
  useEffect(() => {
    if (phase !== 'PLAYING' || outcome !== 'idle') return;

    const timer = window.setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          soundEngine.playWrong();
          setOutcome('timeout');
          return 0;
        }
        const nextVal = prev - 1;
        // Urgent alarm pulse in last 5 seconds
        soundEngine.playTick(nextVal <= 5);
        return nextVal;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [phase, outcome, levelIndex, questionIndex]);

  const handleToggleMusic = useCallback(() => {
    setMusicEnabled((prev) => {
      const next = !prev;
      soundEngine.updateSettings({ musicEnabled: next });
      return next;
    });
  }, []);

  const handleToggleSfx = useCallback(() => {
    setSfxEnabled((prev) => {
      const next = !prev;
      soundEngine.updateSettings({ sfxEnabled: next });
      return next;
    });
  }, []);

  const handleVolumeChange = useCallback((val: number) => {
    setVolume(val);
    soundEngine.updateSettings({ volume: val });
  }, []);

  const resetQuestionUI = useCallback((nextLvlIdx: number, nextQIdx: number) => {
    const q = LEVELS[nextLvlIdx].questions[nextQIdx];
    setOutcome('idle');
    setSelectedOptionIndex(null);
    setHintVisible(false);
    setTimeRemaining(q.timeLimitSec);
  }, []);

  const handleStartMission = useCallback(() => {
    soundEngine.unlock();
    soundEngine.updateSettings({ musicEnabled, sfxEnabled, volume });
    soundEngine.playGameStart();
    soundEngine.setMusicMood(LEVELS[0].musicMood);

    setLevelIndex(0);
    setQuestionIndex(0);
    setUnlockedLevels([]);
    setScore(0);
    setCorrectCount(0);
    setLevelStats(
      LEVELS.map((l) => ({
        levelId: l.id,
        code: l.code,
        titleEn: l.titleEn,
        correct: 0,
        total: l.questions.length,
      }))
    );
    missionStartMsRef.current = Date.now();
    resetQuestionUI(0, 0);
    setPhase('PLAYING');
  }, [musicEnabled, sfxEnabled, volume, resetQuestionUI]);

  const handleSelectOption = useCallback(
    (optionIdx: number) => {
      if (phase !== 'PLAYING' || outcome !== 'idle') return;
      setSelectedOptionIndex(optionIdx);

      const isCorrect = optionIdx === currentQuestion.correctIndex;
      if (isCorrect) {
        soundEngine.playCorrect();
        const gained = hintVisible
          ? Math.max(0, POINTS_PER_CORRECT - HINT_PENALTY)
          : POINTS_PER_CORRECT;
        setScore((s) => s + gained);
        setCorrectCount((c) => c + 1);
        setLevelStats((prev) =>
          prev.map((stat) =>
            stat.levelId === currentLevel.id
              ? { ...stat, correct: stat.correct + 1 }
              : stat
          )
        );
        setOutcome('correct');
      } else {
        soundEngine.playWrong();
        setOutcome('wrong');
      }
    },
    [phase, outcome, currentQuestion.correctIndex, currentLevel.id, hintVisible]
  );

  const handleUseHint = useCallback(() => {
    if (outcome !== 'idle' || hintVisible) return;
    soundEngine.playHint();
    setHintVisible(true);
  }, [outcome, hintVisible]);

  const handleNext = useCallback(() => {
    soundEngine.playButtonClick();
    const isLastQuestionInLevel = questionIndex === currentLevel.questions.length - 1;
    const isLastLevel = levelIndex === LEVELS.length - 1;

    if (!isLastQuestionInLevel) {
      const nextQ = questionIndex + 1;
      setQuestionIndex(nextQ);
      resetQuestionUI(levelIndex, nextQ);
      return;
    }

    // Mark current door unlocked
    setUnlockedLevels((prev) =>
      prev.includes(levelIndex) ? prev : [...prev, levelIndex]
    );

    if (isLastLevel) {
      // Stop ambient music right before the blackout silence finale
      soundEngine.setMusicMood('off');
      const durSec = Math.max(
        1,
        Math.round((Date.now() - missionStartMsRef.current) / 1000)
      );
      setMissionDurationSec(durSec);

      const rank = getRankForScore(score);
      const updated = saveMissionHistory({
        id: String(Date.now()),
        dateIso: new Date().toISOString(),
        score,
        correctCount,
        totalQuestions: TOTAL_QUESTIONS,
        durationSec: durSec,
        rankEn: rank.titleEn,
      });
      setHistory(updated);
      setPhase('VICTORY');
      return;
    }

    // Heavy metallic door opening sound & transition to next level
    soundEngine.playDoorUnlock();
    setPhase('DOOR_TRANSITION');
  }, [questionIndex, currentLevel.questions.length, levelIndex, resetQuestionUI, score, correctCount]);

  const handleDoorTransitionComplete = useCallback(() => {
    const nextLvl = levelIndex + 1;
    setLevelIndex(nextLvl);
    setQuestionIndex(0);
    resetQuestionUI(nextLvl, 0);
    soundEngine.setMusicMood(LEVELS[nextLvl].musicMood);
    setPhase('PLAYING');
  }, [levelIndex, resetQuestionUI]);

  const handleRestart = useCallback(() => {
    soundEngine.playButtonClick();
    soundEngine.setMusicMood('off');
    setPhase('INTRO');
    setLevelIndex(0);
    setQuestionIndex(0);
    setUnlockedLevels([]);
    setScore(0);
    setCorrectCount(0);
    resetQuestionUI(0, 0);
  }, [resetQuestionUI]);

  // Calculate global question number 1..15
  const globalQuestionNumber = levelIndex * 3 + questionIndex + 1;

  if (phase === 'INTRO') {
    return (
      <IntroScreen
        onStartMission={handleStartMission}
        musicEnabled={musicEnabled}
        sfxEnabled={sfxEnabled}
        volume={volume}
        onToggleMusic={handleToggleMusic}
        onToggleSfx={handleToggleSfx}
        onVolumeChange={handleVolumeChange}
        history={history}
      />
    );
  }

  if (phase === 'DOOR_TRANSITION') {
    const nextLevel = LEVELS[Math.min(LEVELS.length - 1, levelIndex + 1)];
    return (
      <DoorTransition
        completedLevel={currentLevel}
        nextLevel={nextLevel}
        onContinue={handleDoorTransitionComplete}
      />
    );
  }

  if (phase === 'VICTORY') {
    return (
      <VictoryVaultScreen
        score={score}
        correctCount={correctCount}
        durationSec={missionDurationSec}
        levelStats={levelStats}
        musicEnabled={musicEnabled}
        sfxEnabled={sfxEnabled}
        volume={volume}
        onToggleMusic={handleToggleMusic}
        onToggleSfx={handleToggleSfx}
        onVolumeChange={handleVolumeChange}
        onRestart={handleRestart}
      />
    );
  }

  return (
    <QuizStage
      level={currentLevel}
      levelIndex={levelIndex}
      questionIndexInLevel={questionIndex}
      question={currentQuestion}
      globalQuestionNumber={globalQuestionNumber}
      unlockedLevels={unlockedLevels}
      score={score}
      timeRemaining={timeRemaining}
      outcome={outcome}
      selectedOptionIndex={selectedOptionIndex}
      hintVisible={hintVisible}
      musicEnabled={musicEnabled}
      sfxEnabled={sfxEnabled}
      volume={volume}
      onSelectOption={handleSelectOption}
      onUseHint={handleUseHint}
      onNext={handleNext}
      onRestart={handleRestart}
      onToggleMusic={handleToggleMusic}
      onToggleSfx={handleToggleSfx}
      onVolumeChange={handleVolumeChange}
    />
  );
}
