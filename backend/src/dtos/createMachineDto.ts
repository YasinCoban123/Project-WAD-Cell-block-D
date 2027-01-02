export interface CreateMachineDto {
  name: string;
  type: string;
  status: "In service" | "Out of service";
  image?: string | null;
}

export function validateCreateMachine(data: unknown) {
  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    return {
      isValid: false,
      errors: ["Invalid request body."],
    };
  }
  if (
    !("name" in data) ||
    typeof data.name !== "string" ||
    data.name.trim() === ""
  ) {
    return {
      isValid: false,
      errors: ["Machine name is required."],
    };
  }
  if (
    !("type" in data) ||
    typeof data.type !== "string" ||
    data.type.trim() === ""
  ) {
    return {
      isValid: false,
      errors: ["Machine type is required."],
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
  if (
    "image" in data &&
    data.image !== null &&
    typeof data.image !== "string"
  ) {
    return {
      isValid: false,
      errors: ["Invalid machine image."],
    };
  }
  return {
    isValid: true,
    errors: [],
  };
}
