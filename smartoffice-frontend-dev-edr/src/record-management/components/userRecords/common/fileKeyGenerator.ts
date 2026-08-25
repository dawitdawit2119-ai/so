export const generateFileKey = (file: File): string => {
  return `${file.name}-${file.size}-${file.lastModified}`;
};
