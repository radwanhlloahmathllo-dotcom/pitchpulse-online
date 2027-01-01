import React, { useEffect, useReducer, useState } from 'react';
import { buildCommentary, COMMENTATOR_NAMES, UI_LABELS } from './i18n';
import { createInitialMatchState, matchReducer } from './state/matchReducer';
import { loadMatchState, saveMatchState } from './storage';
import { CommentatorPersona, Language, MatchEventType } from './types';

export default function App() {
  const [roomCode] = useState('PITCH-01');

  const [state, dispatch] = useReducer(matchReducer, undefined, () => {
    return loadMatchState(roomCode) ?? createInitialMatchState(roomCode, 'Home XI', 'Away XI');
  });

  const [side, setSide] = useState<'home' | 'away'>('home');
  const [playerName, setPlayerName] = useState('');

  const ui = UI_LABELS[state.language];

  useEffect(() => {
    document.documentElement.dir = ui.dir;
    document.documentElement.lang = state.language;
    saveMatchState(state);
  }, [state, ui.dir]);

  useEffect(() => {
    if (!state.isRunning) return;
    const timer = window.setInterval(() => {
      dispatch({ type: 'TICK_MINUTE' });
    }, 1500);
    return () => window.clearInterval(timer);
  }, [state.isRunning]);

  const triggerEvent = (eventType: MatchEventType) => {
    const team = side === 'home' ? state.homeTeam : state.awayTeam;
    const commentary = buildCommentary(
      state.commentator,
      state.language,
      eventType,
      team.name,
      playerName
    );
    dispatch({
      type: 'RECORD_EVENT',
      eventType,
      side,
      playerName: playerName.trim() || undefined,
      commentary,
    });
    setPlayerName('');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 max-w-2xl mx-auto space-y-4">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div>
          <h1 className="text-xl font-bold">{ui.appTitle}</h1>
          <p className="text-xs text-slate-400">
            {state.roomCode} • {state.minute}&apos; {ui.minuteLabel}
          </p>
        </div>

        <div className="flex gap-2">
          {(['ar', 'fr', 'en'] as Language[]).map((lang) => (
            <button
              key={lang}
              onClick={() => dispatch({ type: 'SET_LANGUAGE', language: lang })}
              className={`px-2.5 py-1 rounded text-xs font-semibold ${
                state.language === lang ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800'
              }`}
            >
              {lang.toUpperCase()}
            </button>
          ))}
        </div>
      </header>

      <section className="grid grid-cols-3 items-center text-center bg-slate-900 rounded-xl p-4 border border-slate-800">
        <div>
          <div className="text-sm text-slate-400">{ui.home}</div>
          <div className="font-bold text-lg">{state.homeTeam.name}</div>
          <div className="text-xs text-slate-400">
            {state.homeTeam.possession}% • {state.homeTeam.shots} shots
          </div>
        </div>

        <div className="text-4xl font-black tracking-wider text-emerald-400">
          {state.homeTeam.score} - {state.awayTeam.score}
        </div>

        <div>
          <div className="text-sm text-slate-400">{ui.away}</div>
          <div className="font-bold text-lg">{state.awayTeam.name}</div>
          <div className="text-xs text-slate-400">
            {state.awayTeam.possession}% • {state.awayTeam.shots} shots
          </div>
        </div>
      </section>

      <section className="flex flex-wrap gap-2 items-center justify-between bg-slate-900 p-3 rounded-xl border border-slate-800">
        <div className="flex gap-2">
          {!state.isRunning ? (
            <button
              onClick={() => dispatch({ type: 'START_MATCH' })}
              className="bg-emerald-500 text-slate-950 font-bold px-4 py-2 rounded-lg text-sm"
            >
              {ui.startMatch}
            </button>
          ) : (
            <button
              onClick={() => dispatch({ type: 'PAUSE_MATCH' })}
              className="bg-amber-400 text-slate-950 font-bold px-4 py-2 rounded-lg text-sm"
            >
              {ui.pauseMatch}
            </button>
          )}
          <button
            onClick={() => dispatch({ type: 'RESET_MATCH', homeName: 'Home XI', awayName: 'Away XI' })}
            className="bg-slate-800 px-3 py-2 rounded-lg text-sm"
          >
            {ui.resetMatch}
          </button>
        </div>

        <select
          value={state.commentator}
          onChange={(e) =>
            dispatch({
              type: 'SET_COMMENTATOR',
              commentator: e.target.value as CommentatorPersona,
            })
          }
          className="bg-slate-800 text-sm rounded-lg px-3 py-2 border border-slate-700"
        >
          {(['chawali', 'derradji', 'khlif'] as CommentatorPersona[]).map((persona) => (
            <option key={persona} value={persona}>
              {COMMENTATOR_NAMES[persona][state.language]}
            </option>
          ))}
        </select>
      </section>

      <section className="bg-slate-900 p-3 rounded-xl border border-slate-800 space-y-3">
        <div className="flex gap-2">
          <button
            onClick={() => setSide('home')}
            className={`flex-1 py-2 rounded-lg text-sm font-semibold ${
              side === 'home' ? 'bg-sky-500 text-slate-950' : 'bg-slate-800'
            }`}
          >
            {ui.home}
          </button>
          <button
            onClick={() => setSide('away')}
            className={`flex-1 py-2 rounded-lg text-sm font-semibold ${
              side === 'away' ? 'bg-sky-500 text-slate-950' : 'bg-slate-800'
            }`}
          >
            {ui.away}
          </button>
        </div>

        <input
          type="text"
          value={playerName}
          onChange={(e) => setPlayerName(e.target.value)}
          placeholder="Player / اللاعب"
          className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
        />

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <button onClick={() => triggerEvent('goal')} className="bg-emerald-600 py-2 rounded-lg text-sm font-bold">
            {ui.goal}
          </button>
          <button onClick={() => triggerEvent('chance')} className="bg-slate-800 py-2 rounded-lg text-sm font-semibold">
            {ui.chance}
          </button>
          <button onClick={() => triggerEvent('card')} className="bg-yellow-500 text-slate-950 py-2 rounded-lg text-sm font-bold">
            {ui.card}
          </button>
          <button onClick={() => triggerEvent('substitution')} className="bg-slate-800 py-2 rounded-lg text-sm font-semibold">
            {ui.substitution}
          </button>
        </div>
      </section>

      <section className="bg-slate-900 p-3 rounded-xl border border-slate-800 space-y-2">
        <h2 className="text-sm font-bold text-slate-300">Live Commentary</h2>
        {state.events.length === 0 ? (
          <p className="text-xs text-slate-500">No events yet.</p>
        ) : (
          <ul className="space-y-2 max-h-60 overflow-y-auto">
            {state.events.map((ev) => (
              <li key={ev.id} className="text-sm bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <span className="text-emerald-400 font-bold me-2">{ev.minute}&apos;</span>
                <span>{ev.commentary}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
