import { useEffect, useRef } from 'react';
import { currentTurn } from '@/game/engine';
import type { RoomView } from '@/online/room';
import { play } from './sound';

/** Avisa quem entrou e de quem é a vez. */
export function useRoomSounds(room: RoomView | null) {
  const s = room?.state;
  const people = s?.players.length ?? 0;
  const turn = s && (s.phase === 'clues' || s.phase === 'draw') && s.order.length ? `${s.turn}/${currentTurn(s)}` : '';
  const before = useRef(people);
  useEffect(() => {
    if (before.current && people > before.current) play('join');
    before.current = people;
  }, [people]);
  useEffect(() => {
    if (turn && turn.endsWith('/' + room?.me)) play('turn');
  }, [turn, room?.me]);
}
