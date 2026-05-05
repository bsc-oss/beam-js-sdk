/*
Copyright 2026 Belgian Secure Communications (BSC)
Copyright 2022 The Matrix.org Foundation C.I.C.

Licensed under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License.
You may obtain a copy of the License at

    http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software
distributed under the License is distributed on an "AS IS" BASIS,
WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
See the License for the specific language governing permissions and
limitations under the License.

Modified by Belgian Secure Communications for Beam application on 2026-02-09
*/

import fetchMock, { manageFetchMockGlobally } from "@fetch-mock/vitest";

vi.mock("../src/http-api/utils", async () => ({
    ...(await vi.importActual("../src/http-api/utils")),
    // We mock timeoutSignal otherwise it causes tests to leave timers running
    timeoutSignal: () => new AbortController().signal,
}));

manageFetchMockGlobally();

beforeEach(() => {
    fetchMock.hardReset();
    fetchMock.mockGlobal();
});

// Don't make test fail too soon due to timeouts while debugging.
if (process.env.VSCODE_INSPECTOR_OPTIONS) {
    vi.setConfig({ testTimeout: 60 * 1000 * 5 }); // 5 minutes
}

// PG_CHANGED: Prevent tests from hanging due to unref'd timers
// Override setTimeout and setInterval to automatically call .unref()
// This prevents timers from keeping the Node.js process alive
const originalSetTimeout = globalThis.setTimeout;
const originalSetInterval = globalThis.setInterval;

globalThis.setTimeout = ((callback: Function, delay?: number, ...args: any[]) => {
    const id = originalSetTimeout(callback, delay, ...args);
    // Call unref() if available (Node.js environment)
    if (id && typeof id === "object" && "unref" in id) {
        (id as any).unref();
    }
    return id;
}) as typeof setTimeout;

globalThis.setInterval = ((callback: Function, delay?: number, ...args: any[]) => {
    const id = originalSetInterval(callback, delay, ...args);
    // Call unref() if available (Node.js environment)
    if (id && typeof id === "object" && "unref" in id) {
        (id as any).unref();
    }
    return id;
}) as typeof setInterval;
