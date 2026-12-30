export interface CreateProjectDto {
  name: string;
  description: string;
  tools: string[];
  webAddress: string;
  timePerTool: number;
  status: "active" | "published";
}

export function validateCreateProject(dto: any): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!dto.name || typeof dto.name !== 'string') {
    errors.push("Name is required and must be a string");
  }
  if (!dto.description || typeof dto.description !== 'string') {
    errors.push("Description is required and must be a string");
  }
  if (!Array.isArray(dto.tools)) {
    errors.push("Tools must be an array");
  }
  if (!dto.webAddress || typeof dto.webAddress !== 'string') {
    errors.push("WebAddress is required and must be a string");
  }
  if (typeof dto.timePerTool !== 'number' || dto.timePerTool <= 0) {
    errors.push("TimePerTool must be a number greater than 0");
  }
  if (dto.status !== "active" && dto.status !== "published") {
    errors.push("Status must be 'active' or 'published'");
  }

  return { isValid: errors.length === 0, errors };
}