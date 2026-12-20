import { describe, expect, test, vi } from "vitest";

vi.mock("openid-client", () => {
  let states = 0;
  return {
    discovery: async () => ({}),
    None: () => ({}),
    randomPKCECodeVerifier: () => "verifier",
    calculatePKCECodeChallenge: async () => "challenge",
    randomState: () => `state-${++states}`,
    randomNonce: () => "nonce",
    buildAuthorizationUrl: (_configuration: unknown, parameters: { state: string }) =>
      new URL(`https://idp.example/authorize?state=${parameters.state}`),
    authorizationCodeGrant: async () => ({ claims: () => ({ sub: "admin", groups: ["admins"] }) }),
  };
});

process.env.OIDC_ISSUER_URL = "https://idp.example";
process.env.OIDC_CLIENT_ID = "portal";
process.env.OIDC_REDIRECT_URI = "https://portal.example/api/auth/oidc/callback";
process.env.OIDC_ALLOWED_GROUPS = "admins";
delete process.env.OIDC_CLIENT_SECRET;
delete process.env.OIDC_CLIENT_AUTH_METHOD;

const { createOidcAuthorizationUrl, completeOidcAuthorization } = await import("../src/services/oidcService.js");

const start = async (address: string) => (await createOidcAuthorizationUrl(address)).searchParams.get("state")!;
const finish = (state: string) => completeOidcAuthorization(new URL(`http://localhost/callback?code=x&state=${state}`));

describe("pending OIDC logins", () => {
  test("a flooding address neither blocks new logins nor pushes out other addresses", async () => {
    const early = await start("10.0.0.1");
    const flood: string[] = [];
    for (let index = 0; index < 1_500; index += 1) flood.push(await start("203.0.113.9"));
    const late = await start("10.0.0.2");

    await expect(finish(early)).resolves.toMatchObject({ subject: "admin" });
    await expect(finish(late)).resolves.toMatchObject({ subject: "admin" });
    await expect(finish(flood[0])).rejects.toThrow("missing or expired");
    await expect(finish(flood.at(-1)!)).resolves.toMatchObject({ subject: "admin" });
  });
});
