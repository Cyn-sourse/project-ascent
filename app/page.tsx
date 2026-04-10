"use client";
import { useState, useEffect } from "react";

const QUEST_POOL = [
  { name: "10k Steps 🚶", xp: 20 },
  { name: "No Sugar Today 🍬❌", xp: 25 },
  { name: "Drink 2L Water 💧", xp: 15 },
  { name: "Workout 💪", xp: 25 },
  { name: "Eat Clean 🍽️", xp: 20 },
];

export default function Home() {
  const [xp, setXp] = useState(0);
  const [gold, setGold] = useState(0);
  const [streak, setStreak] = useState(0);
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [achievements, setAchievements] = useState<string[]>([]);
  const [quests, setQuests] = useState<any[]>([]);
  const [completedQuests, setCompletedQuests] = useState<number[]>([]);
  const [lastPlayedDate, setLastPlayedDate] = useState("");

  const level = Math.floor(xp / 100);
  const progress = xp % 100;

  const today = new Date().toDateString();

  // 🎲 Generate quests
  const generateQuests = () => {
    const shuffled = [...QUEST_POOL].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, 3);
  };

  // LOAD + DAILY RESET
  useEffect(() => {
    const savedData = localStorage.getItem("gameData");

    if (savedData) {
      const parsed = JSON.parse(savedData);

      // 🔄 Check if new day
      if (parsed.lastPlayedDate !== today) {
        setQuests(generateQuests());
        setCompletedQuests([]);
        setLastPlayedDate(today);
      } else {
        setQuests(parsed.quests || generateQuests());
        setCompletedQuests(parsed.completedQuests || []);
        setLastPlayedDate(parsed.lastPlayedDate);
      }

      setXp(parsed.xp || 0);
      setGold(parsed.gold || 0);
      setStreak(parsed.streak || 0);
      setAchievements(parsed.achievements || []);
    } else {
      setQuests(generateQuests());
      setLastPlayedDate(today);
    }
  }, []);

  // SAVE
  useEffect(() => {
    const data = {
      xp,
      gold,
      streak,
      achievements,
      quests,
      completedQuests,
      lastPlayedDate,
    };

    localStorage.setItem("gameData", JSON.stringify(data));
  }, [xp, gold, streak, achievements, quests, completedQuests, lastPlayedDate]);

  // XP SYSTEM
  const addXP = (amount: number) => {
    const newXP = xp + amount;
    const oldLevel = Math.floor(xp / 100);
    const newLevel = Math.floor(newXP / 100);

    if (newLevel > oldLevel) {
      setShowLevelUp(true);
      setTimeout(() => setShowLevelUp(false), 2000);
    }

    setXp(newXP);
  };

  // COMPLETE QUEST
  const completeQuest = (index: number) => {
    if (completedQuests.includes(index)) return;

    const quest = quests[index];
    addXP(quest.xp);

    setCompletedQuests((prev) => [...prev, index]);
  };

  // TASKS
  const completeTask = (type: string) => {
    let xpGain = 0;
    let goldGain = 0;

    if (type === "diet") xpGain = 10;
    if (type === "workout") {
      xpGain = 15;
      goldGain = 10;
    }
    if (type === "steps") xpGain = 5;
    if (type === "water") xpGain = 5;

    addXP(xpGain);
    setGold((prev) => prev + goldGain);
  };

  const completeDay = () => {
    setGold((prev) => prev + 20);
    setStreak((prev) => prev + 1);
  };

  const openLoot = () => {
    const rewards = [
      { xp: 50, gold: 0 },
      { xp: 0, gold: 30 },
      { xp: 20, gold: 20 },
    ];

    const reward = rewards[Math.floor(Math.random() * rewards.length)];

    addXP(reward.xp);
    setGold((prev) => prev + reward.gold);
  };

  return (
    <div className="p-6 max-w-xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold text-center">
        🎮 Project Ascent
      </h1>

      {showLevelUp && (
        <div className="text-center text-green-600 font-bold text-xl animate-bounce">
          🎉 LEVEL UP!
        </div>
      )}

      {/* STATS */}
      <div className="bg-gray-100 p-4 rounded-xl space-y-3 shadow">
        <p className="font-semibold">Level: {level}</p>

        <div className="w-full bg-gray-300 rounded-full h-4">
          <div
            className="bg-blue-500 h-4 rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          ></div>
        </div>

        <p>XP: {xp}</p>
        <p>Gold: 💰 {gold}</p>
        <p>Streak: 🔥 {streak}</p>
      </div>

      {/* DAILY QUESTS */}
      <div className="bg-white p-4 rounded-xl shadow">
        <h2 className="font-bold mb-2">🎲 Daily Quests</h2>

        <div className="space-y-2">
          {quests.map((q, i) => (
            <button
              key={i}
              onClick={() => completeQuest(i)}
              className={`w-full p-2 rounded ${
                completedQuests.includes(i)
                  ? "bg-green-200 line-through"
                  : "bg-blue-100"
              }`}
            >
              {q.name} (+{q.xp} XP)
            </button>
          ))}
        </div>
      </div>

      {/* TASKS */}
      <div className="grid grid-cols-2 gap-3">
        <button onClick={() => completeTask("diet")} className="btn">
          Diet ✅
        </button>
        <button onClick={() => completeTask("workout")} className="btn">
          Workout 💪
        </button>
        <button onClick={() => completeTask("steps")} className="btn">
          Steps 🚶
        </button>
        <button onClick={() => completeTask("water")} className="btn">
          Water 💧
        </button>
      </div>

      <button
        onClick={completeDay}
        className="w-full bg-green-500 text-white py-2 rounded-xl hover:scale-105 transition"
      >
        Complete Day 🎯
      </button>

      <button
        onClick={openLoot}
        className="w-full bg-yellow-500 text-white py-2 rounded-xl hover:scale-105 transition"
      >
        Open Loot Box 🎁
      </button>

      {/* ACHIEVEMENTS */}
      <div className="bg-white p-4 rounded-xl shadow">
        <h2 className="font-bold mb-2">🏆 Achievements</h2>

        {achievements.length === 0 && (
          <p className="text-gray-500">No achievements yet...</p>
        )}

        <ul className="space-y-1">
          {achievements.map((a, i) => (
            <li key={i} className="bg-yellow-100 p-2 rounded">
              {a}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}