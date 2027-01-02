import type { Session } from "../models/session.js";

export interface SessionResponseDto {
  id: number;
  date: string;
  durationMinutes: number;
  leader: {
    id: number;
    name: string;
  };
}

export function toSessionResponse(session: Session): SessionResponseDto {
  return {
    id: session.id,
    date: session.date.toISOString(),
    durationMinutes: session.durationMinutes,
    leader: {
      id: session.leader.id,
      name: session.leader.name,
    },
  };
}
