import { describe, expect, test, vi } from "vitest";
import { scanFritzbox } from "../src/services/scan/fritzbox.js";
import type { ScanJob } from "../src/services/scan/types.js";

vi.mock("../src/services/scan/probe.js", () => ({
  probe: async (_url: string, _signal: AbortSignal, _method: string, body: string) => ({
    status: 200,
    body: body.includes("GetHostNumberOfEntries")
      ? "<NewHostNumberOfEntries>1</NewHostNumberOfEntries>"
      : "<NewIPAddress>192.168.1.5</NewIPAddress><NewHostName>A &amp;lt; B &amp; C</NewHostName><NewActive>1</NewActive>",
  }),
}));

describe("FRITZ!Box host list", () => {
  test("decodes XML entities only once", async () => {
    const job: ScanJob = { id: "1", source: "fritzbox", state: "running", checked: 0, total: 0, devices: [], startedAt: "" };
    await scanFritzbox("192.168.1.1", job, new AbortController().signal);
    expect(job.devices[0].name).toBe("A &lt; B & C");
  });
});
