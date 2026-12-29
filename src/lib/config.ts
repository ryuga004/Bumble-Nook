function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set`);
  return value;
}

export const config = {
  get siteUrl() {
    return required("SITE_URL").replace(/\/$/, "");
  },
  get publicHost() {
    return required("PUBLIC_HOST").toLowerCase();
  },
  get adminHost() {
    return required("ADMIN_HOST").toLowerCase();
  },
  get adminUrl() {
    return required("BETTER_AUTH_URL").replace(/\/$/, "");
  },
};
