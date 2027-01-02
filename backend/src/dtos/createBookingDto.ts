export interface CreateBookingDto {
  startTime: string;
  endTime: string;
}

export function validateCreateBooking(data: unknown) {
  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    return {
      isValid: false,
      errors: ["Invalid request body."],
    };
  }

  if (
    !("startTime" in data) ||
    typeof data.startTime !== "string" ||
    Number.isNaN(Date.parse(data.startTime))
  ) {
    return {
      isValid: false,
      errors: ["Invalid start time."],
    };
  }

  if (
    !("endTime" in data) ||
    typeof data.endTime !== "string" ||
    Number.isNaN(Date.parse(data.endTime))
  ) {
    return {
      isValid: false,
      errors: ["Invalid end time."],
    };
  }

  const start = new Date(data.startTime);
  const end = new Date(data.endTime);

  if (start <= new Date()) {
    return {
      isValid: false,
      errors: ["Booking must be in the future."],
    };
  }

  if (end <= start) {
    return {
      isValid: false,
      errors: ["End time must be after start time."],
    };
  }

  return {
    isValid: true,
    errors: [],
  };
}
