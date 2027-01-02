export interface UpdateMachineStatusDto {
  status: "In service" | "Out of service";
}

export function validateUpdateMachineStatus(data: unknown) {
  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    return {
      isValid: false,
      errors: ["Invalid request body."],
    };
  }
  if (
    !("status" in data) ||
    (data.status !== "In service" && data.status !== "Out of service")
  ) {
    return {
      isValid: false,
      errors: ["Invalid machine status."],
    };
  }
  return {
    isValid: true,
    errors: [],
  };
}
