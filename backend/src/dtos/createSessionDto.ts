export interface CreateSessionDto {
  date: string;
  durationMinutes: number;
}

export function validateCreateSession(data: unknown) {
  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    return {
      isValid: false,
      errors: ["Invalid request body."],
    };
  }
  if (
    !("date" in data) ||
    typeof data.date !== "string" ||
    Number.isNaN(Date.parse(data.date))
  ) {
    return {
      isValid: false,
      errors: ["Invalid session date."],
    };
  }
  const sessionDate = new Date(data.date);

  if (sessionDate <= new Date()) {
    return {
      isValid: false,
      errors: ["Session must be in the future."],
    };
  }
  if (
    !("durationMinutes" in data) ||
    typeof data.durationMinutes !== "number" ||
    !Number.isSafeInteger(data.durationMinutes) ||
    data.durationMinutes < 1
  ) {
    return {
      isValid: false,
      errors: ["Invalid session duration."],
    };
  }

  return {
    isValid: true,
    errors: [],
  };
}
