'use client';

import { useEffect, useState } from 'react';
import { User, GameData } from '../types';
import AuthClient from './AuthClient';
import GameClient from './GameClient';

export default function Page() {
  const [user, setUser] = useState<User | null>(null);
  const [gameData, setGameData] = useState<GameData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkSession() {
      const userId = localStorage.getItem('syndicate_user_id');
      if (userId) {
        try {
          const [userRes, gameRes] = await Promise.all([
            fetch(`/api/user?id=${userId}`),
            fetch(`/api/game`)
          ]);

          if (userRes.ok && gameRes.ok) {
            const userData = await userRes.json();
            const gameData = await gameRes.json();
            setUser(userData);
            setGameData(gameData);
          } else {
            localStorage.removeItem('syndicate_user_id');
          }
        } catch (err) {
          console.error("Session check failed", err);
          localStorage.removeItem('syndicate_user_id');
        }
      }
      setLoading(false);
    }

    checkSession();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-cyan-500/20 border-t-cyan-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user || !gameData) {
    return <AuthClient />;
  }

  return <GameClient initialUserData={user} initialGameData={gameData} />;
}
