function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set`);
  return value;
}

export const config = {
  get siteOrigin() {
    return new URL(required("SITE_URL")).origin;
  },
};
