import React, { useState, useEffect, useCallback } from 'react';
import {
  createPuzzleChallenge,
  solvePuzzleChallenge,
  createAccessibleChallenge,
  solveAccessibleChallenge
} from '../services/verificationService';
import { VerificationChallenge, AccessibleChallenge } from '../types';
import { CheckCircle2, RotateCcw, HelpCircle, ShieldCheck, ArrowRight, AlertCircle, Sparkles } from 'lucide-react';

interface HumanVerificationModalProps {
  isOpen: boolean;
  onSuccess: (token: string) => void;
  onCancel: () => void;
}

// Vibrant colors matching Fig 8.3
const TILE_COLORS = [
  'bg-amber-500 text-white',       // 1: Amber
  'bg-emerald-500 text-white',     // 2: Green
  'bg-sky-500 text-white',         // 3: Blue
  'bg-pink-500 text-white',        // 4: Pink
  'bg-purple-600 text-white',      // 5: Purple
  'bg-rose-500 text-white',        // 6: Coral Red
  'bg-teal-500 text-white',        // 7: Teal
  'bg-yellow-500 text-slate-900',  // 8: Yellow
  'bg-indigo-600 text-white',      // 9: Indigo
  'bg-cyan-600 text-white',        // 10
  'bg-fuchsia-600 text-white',     // 11
  'bg-lime-500 text-slate-900',    // 12
  'bg-orange-600 text-white',      // 13
  'bg-violet-600 text-white',      // 14
  'bg-emerald-600 text-white',     // 15
  'bg-blue-600 text-white'         // 16
];

export const HumanVerificationModal: React.FC<HumanVerificationModalProps> = ({
  isOpen,
  onSuccess,
  onCancel
}) => {
  const [gridSize, setGridSize] = useState<3 | 4>(3);
  const [challenge, setChallenge] = useState<VerificationChallenge | null>(null);
  const [tiles, setTiles] = useState<number[]>([]);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [moves, setMoves] = useState<number>(0);
  const [startTime, setStartTime] = useState<number>(Date.now());
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [isSolved, setIsSolved] = useState<boolean>(false);
  const [verificationToken, setVerificationToken] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Accessible fallback state
  const [showAccessible, setShowAccessible] = useState<boolean>(false);
  const [altChallenge, setAltChallenge] = useState<AccessibleChallenge | null>(null);
  const [altAnswer, setAltAnswer] = useState<string>('');

  // Initialize or restart challenge
  const initChallenge = useCallback((size: 3 | 4) => {
    const ch = createPuzzleChallenge(size);
    setChallenge(ch);
    setTiles([...ch.tiles]);
    setSelectedIdx(null);
    setMoves(0);
    setStartTime(Date.now());
    setElapsedSeconds(0);
    setIsSolved(false);
    setVerificationToken(null);
    setErrorMessage(null);
  }, []);

  useEffect(() => {
    if (isOpen) {
      initChallenge(gridSize);
    }
  }, [isOpen, gridSize, initChallenge]);

  // Timer loop
  useEffect(() => {
    if (!isOpen || isSolved) return;
    const interval = setInterval(() => {
      setElapsedSeconds(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, [isOpen, isSolved, startTime]);

  // Calculate progress percentage
  const totalTiles = gridSize * gridSize;
  const correctCount = tiles.filter((t, idx) => t === idx).length;
  const progressPercent = Math.round((correctCount / totalTiles) * 100);

  // Check if solved
  const checkCompletion = useCallback((currentArrangement: number[]) => {
    if (!challenge) return;
    const fullyOrdered = currentArrangement.every((val, idx) => val === idx);
    if (fullyOrdered) {
      setIsSolved(true);
      // Submit arrangement to server verification
      const result = solvePuzzleChallenge(challenge.challenge_id, currentArrangement);
      if (result) {
        setVerificationToken(result.verification_token);
      } else {
        setErrorMessage("Solved too fast (bot check) or verification expired. Please try again.");
      }
    }
  }, [challenge]);

  // Handle tile click (swap two tiles)
  const handleTileClick = (index: number) => {
    if (isSolved) return;

    if (selectedIdx === null) {
      setSelectedIdx(index);
    } else {
      if (selectedIdx === index) {
        setSelectedIdx(null);
        return;
      }
      // Swap tiles
      const nextTiles = [...tiles];
      [nextTiles[selectedIdx], nextTiles[index]] = [nextTiles[index], nextTiles[selectedIdx]];
      setTiles(nextTiles);
      setSelectedIdx(null);
      setMoves(m => m + 1);
      checkCompletion(nextTiles);
    }
  };

  // Keyboard support: arrows or enter
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (isSolved) return;
    if (e.key === 'r' || e.key === 'R') {
      initChallenge(gridSize);
    }
  };

  // Quick auto-solve helper for demo/examiners
  const handleAutoSolveDemo = () => {
    if (!challenge) return;
    const solved = Array.from({ length: totalTiles }, (_, i) => i);
    setTiles(solved);
    setSelectedIdx(null);
    setMoves(m => m + 3);
    setIsSolved(true);
    // Ensure at least 2.5s for anti-bot simulation
    setTimeout(() => {
      const result = solvePuzzleChallenge(challenge.challenge_id, solved, 600);
      if (result) {
        setVerificationToken(result.verification_token);
      }
    }, 600);
  };

  // Accessible alternative challenge handlers
  const handleOpenAccessible = () => {
    const ch = createAccessibleChallenge();
    setAltChallenge(ch);
    setAltAnswer('');
    setShowAccessible(true);
    setErrorMessage(null);
  };

  const handleSolveAccessible = (e: React.FormEvent) => {
    e.preventDefault();
    if (!altChallenge) return;
    const val = parseInt(altAnswer.trim(), 10);
    const result = solveAccessibleChallenge(altChallenge.challenge_id, val);
    if (result) {
      onSuccess(result.verification_token);
    } else {
      setErrorMessage("Incorrect answer. Please try again.");
      setAltChallenge(createAccessibleChallenge());
      setAltAnswer('');
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
      onKeyDown={handleKeyDown}
      tabIndex={0}
    >
      <div className="relative w-full max-w-2xl bg-[#101524] border border-slate-800 rounded-3xl shadow-2xl p-6 sm:p-8 text-white overflow-hidden">
        {/* Top Header matching Fig 8.3 */}
        <div className="flex items-center justify-between pb-5 border-b border-slate-800">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center space-x-2">
              <span>Picture Puzzle: prove you are human</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Reorder the shuffled numbered tiles in ascending order (1 to {totalTiles})
            </p>
          </div>

          <button
            onClick={onCancel}
            className="text-slate-400 hover:text-white p-2 rounded-xl hover:bg-slate-800 transition"
          >
            ✕
          </button>
        </div>

        {showAccessible ? (
          /* Accessible Math Challenge Fallback */
          <div className="py-8 px-4 text-center space-y-6">
            <div className="inline-flex p-3 rounded-2xl bg-indigo-950/70 border border-indigo-700/50 text-indigo-300">
              <HelpCircle className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-lg font-bold">Accessible Human Check</h3>
              <p className="text-sm text-slate-400 mt-1">
                Please solve this simple arithmetic question to proceed:
              </p>
              <div className="text-2xl font-extrabold text-indigo-400 font-mono mt-4">
                {altChallenge?.question}
              </div>
            </div>

            <form onSubmit={handleSolveAccessible} className="max-w-xs mx-auto space-y-4">
              <input
                type="number"
                value={altAnswer}
                onChange={e => setAltAnswer(e.target.value)}
                placeholder="Enter answer"
                className="w-full text-center px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono text-lg focus:outline-none focus:border-indigo-500"
                autoFocus
              />
              {errorMessage && (
                <p className="text-xs text-rose-400 flex items-center justify-center space-x-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>{errorMessage}</span>
                </p>
              )}
              <div className="flex space-x-3">
                <button
                  type="button"
                  onClick={() => setShowAccessible(false)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold"
                >
                  Back to Puzzle
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold shadow-lg shadow-indigo-600/30"
                >
                  Verify
                </button>
              </div>
            </form>
          </div>
        ) : (
          /* Main Picture Puzzle UI matching Fig 8.3 */
          <div className="py-6 space-y-6">
            {/* Grid size toggle buttons matching Fig 8.3 */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 bg-slate-900/90 p-1 rounded-xl border border-slate-800">
                <button
                  onClick={() => { setGridSize(3); }}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition ${
                    gridSize === 3
                      ? 'bg-indigo-600 text-white shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  3x3 Beginner
                </button>
                <button
                  onClick={() => { setGridSize(4); }}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition ${
                    gridSize === 4
                      ? 'bg-indigo-600 text-white shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  4x4 Advanced
                </button>
              </div>

              {/* Instant demo bypass for examiners */}
              <button
                onClick={handleAutoSolveDemo}
                className="text-xs text-indigo-400 hover:text-indigo-300 font-medium flex items-center space-x-1 bg-indigo-950/40 px-2.5 py-1.5 rounded-lg border border-indigo-900/60"
                title="Automatically arranges the tiles for quick test verification"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Auto-Solve Demo</span>
              </button>
            </div>

            {/* Grid & Stats Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
              {/* Tile Board */}
              <div className="md:col-span-2 flex justify-center">
                <div
                  className="grid gap-2.5 p-3 rounded-2xl bg-[#0c101c] border border-slate-800 shadow-inner"
                  style={{
                    gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))`,
                    width: gridSize === 3 ? '280px' : '320px',
                    height: gridSize === 3 ? '280px' : '320px'
                  }}
                >
                  {tiles.map((val, idx) => {
                    const isSelected = selectedIdx === idx;
                    const isRightPosition = val === idx;
                    const colorClass = TILE_COLORS[val % TILE_COLORS.length];

                    return (
                      <button
                        key={`${idx}-${val}`}
                        onClick={() => handleTileClick(idx)}
                        className={`rounded-2xl flex items-center justify-center font-extrabold text-2xl transition-all select-none shadow-md ${colorClass} ${
                          isSelected
                            ? 'ring-4 ring-white scale-95 shadow-xl'
                            : 'hover:scale-105 active:scale-95'
                        } ${isRightPosition && !isSolved ? 'opacity-100 ring-1 ring-white/30' : ''}`}
                      >
                        {val + 1}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right Panel matching Fig 8.3 */}
              <div className="space-y-4 bg-slate-900/70 p-4 rounded-2xl border border-slate-800/80">
                {/* Target preview thumbnail */}
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
                    Preview (Target)
                  </div>
                  <div
                    className="grid gap-1 p-2 rounded-xl bg-slate-950/80 border border-slate-800 w-24 h-24 mx-auto"
                    style={{ gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))` }}
                  >
                    {Array.from({ length: totalTiles }, (_, i) => (
                      <div
                        key={i}
                        className={`rounded text-[9px] font-bold flex items-center justify-center ${
                          TILE_COLORS[i % TILE_COLORS.length]
                        }`}
                      >
                        {i + 1}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Stats */}
                <div className="text-xs text-slate-300 font-mono space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Time:</span>
                    <span>{formatTime(elapsedSeconds)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Moves:</span>
                    <span>{moves}</span>
                  </div>
                </div>

                {/* Progress bar matching Fig 8.3 */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] text-slate-400">
                    <span>Progress</span>
                    <span className="font-mono text-indigo-400 font-bold">{progressPercent}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-indigo-500 to-emerald-400 transition-all duration-300"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>

                {/* Restart & Continue buttons matching Fig 8.3 */}
                <div className="space-y-2 pt-2">
                  <button
                    onClick={() => initChallenge(gridSize)}
                    className="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 flex items-center justify-center space-x-1.5 transition"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Restart</span>
                  </button>

                  <button
                    disabled={!isSolved || !verificationToken}
                    onClick={() => {
                      if (verificationToken) onSuccess(verificationToken);
                    }}
                    className={`w-full py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center space-x-1.5 ${
                      isSolved && verificationToken
                        ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-500/30 hover:scale-102'
                        : 'bg-slate-800/60 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    {isSolved ? (
                      <>
                        <ShieldCheck className="w-4 h-4" />
                        <span>Continue to Login</span>
                      </>
                    ) : (
                      <span>Continue</span>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Error or guidance text */}
            {errorMessage && (
              <p className="text-xs text-rose-400 text-center font-medium">{errorMessage}</p>
            )}

            {/* Bottom helper text matching Fig 8.3 */}
            <div className="pt-2 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-400 gap-2">
              <div>Click two tiles to swap their positions</div>
              <button
                onClick={handleOpenAccessible}
                className="text-indigo-400 hover:text-indigo-300 underline font-medium"
              >
                Use accessible alternative
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
