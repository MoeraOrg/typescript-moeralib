const assert = require("node:assert/strict");
const {readFileSync} = require("node:fs");
const {createServer} = require("node:https");
const {afterEach, test} = require("node:test");

const {Caller, MoeraNodeConnectionError} = require("../lib/node/caller.js");
const {MoeraNode} = require("../lib/node/node.js");
const {version: packageVersion} = require("../package.json");

const originalFetch = global.fetch;

afterEach(() => {
    global.fetch = originalFetch;
});

test("userAgent sends the configured User-Agent header", async () => {
    let requestHeaders;
    global.fetch = async (_url, options) => {
        requestHeaders = options.headers;
        return {
            ok: true,
            blob: async () => Buffer.alloc(0)
        };
    };

    const caller = new Caller();
    caller.nodeUrl("https://example.com");
    caller.userAgent("Example Client/1.0");

    await caller.call("test", "/test", {schema: "blob"});

    assert.equal(requestHeaders["User-Agent"], "Example Client/1.0");
});

test("requests use the moeralib package version as the default User-Agent", async () => {
    let requestHeaders;
    global.fetch = async (_url, options) => {
        requestHeaders = options.headers;
        return {
            ok: true,
            blob: async () => Buffer.alloc(0)
        };
    };

    const caller = new Caller();
    caller.nodeUrl("https://example.com");

    await caller.call("test", "/test", {schema: "blob"});

    assert.equal(requestHeaders["User-Agent"], `moeralib/${packageVersion}`);
});

test("only the current create request carries its idempotency key", async () => {
    const node = new MoeraNode("https://example.com");
    node.token("token");
    node.authAdmin();
    const entry = {
        id: "saved", revisionId: "revision", totalRevisions: 1, ownerName: "alice_0", bodySrcHash: "",
        body: "{}", heading: "", createdAt: 0, revisionCreatedAt: 0
    };
    const created = {comment: {...entry, postingId: "post", postingRevisionId: "revision", moment: 1}, total: 1};
    const ok = {errorCode: "ok"};
    const requests = [];
    global.fetch = async (url, {method, headers, body}) => {
        const path = new URL(url).pathname;
        assert.equal(new URL(url).search, "");
        assert.deepEqual(JSON.parse(body), {});
        assert.equal(headers.Authorization, "Bearer token:token");
        requests.push([method, path, headers["Idempotency-Key"]]);
        const result = path.includes("/nodes/") ? ok : path.endsWith("/comments") ? created : entry;
        return {ok: true, json: async () => result};
    };

    await node.createPosting({}, "Post-1");
    await node.createComment("post", {}, "Reply-1");
    await node.createRemotePosting("peer_0", {}, "Post-2");
    await node.createRemoteComment("peer_0", "post", {}, "Reply-2");
    await node.createPosting({});
    await node.updatePosting("post", {});

    assert.deepEqual(requests, [
        ["POST", "/moera/api/postings", "Post-1"],
        ["POST", "/moera/api/postings/post/comments", "Reply-1"],
        ["POST", "/moera/api/nodes/peer_0/postings", "Post-2"],
        ["POST", "/moera/api/nodes/peer_0/postings/post/comments", "Reply-2"],
        ["POST", "/moera/api/postings", undefined],
        ["PUT", "/moera/api/postings/post", undefined]
    ]);
});

test("verifySsl disables certificate verification only for the configured caller", async () => {
    global.fetch = originalFetch;
    const server = createServer({
        key: readFileSync(`${__dirname}/fixtures/localhost-key.pem`),
        cert: readFileSync(`${__dirname}/fixtures/localhost-cert.pem`)
    }, (_request, response) => {
        response.setHeader("Connection", "close");
        response.end("ok");
    });
    await new Promise(resolve => server.listen(0, "localhost", resolve));

    try {
        const {port} = server.address();
        const nodeUrl = `https://localhost:${port}`;

        const insecureCaller = new Caller();
        insecureCaller.nodeUrl(nodeUrl);
        insecureCaller.verifySsl(false);
        await insecureCaller.call("test", "/test", {schema: "blob"});

        const secureCaller = new Caller();
        secureCaller.nodeUrl(nodeUrl);
        await assert.rejects(
            secureCaller.call("test", "/test", {schema: "blob"}),
            MoeraNodeConnectionError
        );
    } finally {
        server.closeAllConnections();
        await new Promise(resolve => server.close(resolve));
    }
});
