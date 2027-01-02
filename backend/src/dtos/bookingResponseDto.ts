import type { Booking } from "../models/booking.js";

export interface BookingResponseDto {
  id: number;
  startTime: string;
  endTime: string;
}
export function toBookingResponse(booking: Booking): BookingResponseDto {
  return {
    id: booking.id,
    startTime: booking.startTime.toISOString(),
    endTime: booking.endTime.toISOString(),
  };
}
